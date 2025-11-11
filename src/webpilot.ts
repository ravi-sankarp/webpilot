import { config } from './config'
import {
  waitForSelector,
  simulateClick,
  simulateInput,
  simulateKeyboard,
  delay,
  findElementByText,
  selectOption,
  checkElement,
  uncheckElement,
  navigateTo,
} from './utils'
import type {
  WebPilotConfig,
  TypeOptions,
  ClickOptions,
  TriggerOptions,
  NavigateOptions,
} from './types'

/**
 * WebPilot - Chainable automation API
 * Runs directly in the browser
 */
export class WebPilot {
  private currentElement: Element | null = null
  private currentElements: Element[] = []
  private commandQueue: Promise<any> = Promise.resolve()

  /**
   * Configure WebPilot globally
   */
  config(options: Partial<WebPilotConfig>): this {
    config.set(options)
    config.log('Configuration updated', options)
    return this
  }

  /**
   * Get a single element by selector
   * Waits for the element to appear in the DOM
   */
  get(selector: string, timeout?: number): this {
    this.commandQueue = this.commandQueue.then(async () => {
      try {
        const element = await waitForSelector(selector, timeout)
        this.currentElement = element
        this.currentElements = [element]
        await delay(config.getValue('defaultWait'))
      } catch (error) {
        config.getValue('errorHandler')(error as Error)
        throw error
      }
    })
    return this
  }

  /**
   * Get multiple elements by selectors
   */
  getAll(selectors: string[], timeout?: number): this {
    this.commandQueue = this.commandQueue.then(async () => {
      try {
        const elements = await Promise.all(
          selectors.map((selector) => waitForSelector(selector, timeout))
        )
        this.currentElements = elements
        this.currentElement = elements[0] || null
        await delay(config.getValue('defaultWait'))
      } catch (error) {
        config.getValue('errorHandler')(error as Error)
        throw error
      }
    })
    return this
  }

  /**
   * Type text into the current element
   * Works with input and textarea elements
   */
  async type(text: string, options?: TypeOptions): Promise<void> {
    const element = this.currentElement

    if (!element) {
      throw new Error('No current element set. Use get() first.')
    }

    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
      throw new Error('Element is not an input or textarea')
    }

    const { clearFirst = true } = options || {}
    simulateInput(element, text, clearFirst)
    
    await delay(config.getValue('defaultWait'))
  }

  /**
   * Click the current element
   */
  async click(options?: ClickOptions): Promise<void> {
    const element = this.currentElement

    if (!element) {
      throw new Error('No current element set. Use get() first.')
    }

    const { doubleClick = false } = options || {}

    // Scroll into view first
    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    await delay(200)

    simulateClick(element, doubleClick)

    await delay(config.getValue('defaultWait'))
  }

  /**
   * Navigate to a path using configured router or native navigation
   */
  async navigate(path: string, options?: NavigateOptions): Promise<void> {
    await navigateTo(path, options)
  }

  /**
   * Visit a URL (alias for navigate)
   */
  async visit(url: string, options?: NavigateOptions): Promise<void> {
    return this.navigate(url, options)
  }

  /**
   * Wait for a specified amount of time
   */
  async wait(ms: number): Promise<void> {
    config.log(`Waiting ${ms}ms`)
    await delay(ms)
  }

  /**
   * Alias for wait
   */
  async sleep(ms: number): Promise<void> {
    return this.wait(ms)
  }

  /**
   * Find element by text content
   */
  contains(text: string, tagName?: string, exact: boolean = false): this {
    this.commandQueue = this.commandQueue.then(async () => {
      try {
        this.currentElement = findElementByText(text, tagName, exact)
        this.currentElements = this.currentElement ? [this.currentElement] : []

        if (!this.currentElement) {
          throw new Error(`No element found containing text: "${text}"`)
        }

        config.log(`Found element containing: "${text}"`, this.currentElement)
        await delay(config.getValue('defaultWait'))
      } catch (error) {
        config.getValue('errorHandler')(error as Error)
        throw error
      }
    })
    return this
  }

  /**
   * Select an option from a dropdown by value
   */
  async select(optionValueOrSelector: string, optionValueOrUndefined?: string): Promise<void> {
    let element: Element | null
    let optionValue: string

    // Parse arguments: select(selector, value) or select(value)
    if (optionValueOrUndefined !== undefined) {
      // select(selector, value)
      element = await waitForSelector(optionValueOrSelector)
      optionValue = optionValueOrUndefined
    } else {
      // select(value)
      element = this.currentElement
      optionValue = optionValueOrSelector
    }

    if (!element) {
      throw new Error('No current element set. Use get() first or provide a selector.')
    }

    await selectOption(element, optionValue)
    await delay(config.getValue('defaultWait'))
  }

  /**
   * Trigger a keyboard event on the current element
   */
  async trigger(key: string, options?: TriggerOptions): Promise<void> {
    const element = this.currentElement
    if (!element) {
      throw new Error('No current element set. Use get() first.')
    }

    simulateKeyboard(element, key, options)
    await delay(config.getValue('defaultWait'))
  }

  /**
   * Check a checkbox or radio button
   */
  async check(selectorOrOptions?: string | ClickOptions): Promise<void> {
    let element: Element | null

    // Parse arguments
    if (typeof selectorOrOptions === 'string') {
      element = await waitForSelector(selectorOrOptions)
    } else {
      element = this.currentElement
    }

    if (!element) {
      throw new Error('No current element set. Use get() first or provide a selector.')
    }

    await checkElement(element)
    await delay(config.getValue('defaultWait'))
  }

  /**
   * Uncheck a checkbox
   */
  async uncheck(selectorOrOptions?: string | ClickOptions): Promise<void> {
    let element: Element | null

    // Parse arguments
    if (typeof selectorOrOptions === 'string') {
      element = await waitForSelector(selectorOrOptions)
    } else {
      element = this.currentElement
    }

    if (!element) {
      throw new Error('No current element set. Use get() first or provide a selector.')
    }

    await uncheckElement(element)
    await delay(config.getValue('defaultWait'))
  }

  /**
   * Get the current element (resolves the command queue first)
   */
  async getCurrentElement(): Promise<Element | null> {
    await this.commandQueue
    return this.currentElement
  }

  /**
   * Get the current elements array (resolves the command queue first)
   */
  async getCurrentElements(): Promise<Element[]> {
    await this.commandQueue
    return this.currentElements
  }

  /**
   * Wait for all queued commands to complete
   */
  async then<T>(
    onfulfilled?: ((value: any) => T | PromiseLike<T>) | null,
    onrejected?: ((reason: any) => T | PromiseLike<T>) | null
  ): Promise<T> {
    return this.commandQueue.then(onfulfilled, onrejected)
  }

  /**
   * Extend WebPilot with custom commands
   */
  extend(name: string, fn: (this: WebPilot, ...args: any[]) => any): void {
    if (name in this) {
      console.warn(`[WebPilot] Command "${name}" already exists and will be overwritten`)
    }
    ;(this as any)[name] = function (...args: any[]) {
      this.commandQueue = this.commandQueue.then(() => fn.apply(this, args))
      return this
    }
  }
}

/**
 * Default webpilot instance for chaining
 */
export const webpilot = new WebPilot()
