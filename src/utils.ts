import { config } from './config'
import { getRouterAdapter } from './router'
import type { NavigateOptions } from './types'

/**
 * Wait for an element to appear in the DOM
 */
export async function waitForSelector(
  selector: string,
  timeout?: number
): Promise<Element> {
  const timeoutMs = timeout ?? config.getValue('timeout')
  
  return new Promise((resolve, reject) => {
    const element = document.querySelector(selector)
    if (element) {
      config.log(`Element found immediately: ${selector}`)
      resolve(element)
      return
    }

    config.log(`Waiting for element: ${selector}`)

    const observer = new MutationObserver(() => {
      const element = document.querySelector(selector)
      if (element) {
        observer.disconnect()
        config.log(`Element found: ${selector}`)
        resolve(element)
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    })

    setTimeout(() => {
      observer.disconnect()
      reject(new Error(`Element "${selector}" not found within ${timeoutMs}ms`))
    }, timeoutMs)
  })
}

/**
 * Simulate a click event on an element
 */
export function simulateClick(element: Element, doubleClick: boolean = false): void {
  // Scroll element into view
  element.scrollIntoView({ behavior: 'smooth', block: 'center' })

  // Focus if focusable
  if (element instanceof HTMLElement && typeof element.focus === 'function') {
    element.focus()
  }

  // Get element position for realistic mouse events
  const rect = element.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2

  // Dispatch mouse events in sequence
  const events = [
    new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button: 0,
    }),
    new MouseEvent('mouseup', {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button: 0,
    }),
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button: 0,
    }),
  ]

  events.forEach((event) => element.dispatchEvent(event))

  // Handle double click
  if (doubleClick) {
    const dblClickEvent = new MouseEvent('dblclick', {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button: 0,
    })
    element.dispatchEvent(dblClickEvent)
  }
  
  config.log('Click simulated on element', element)
}

/**
 * Simulate typing into an input element
 */
export function simulateInput(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: string,
  clearFirst: boolean = true
): void {
  // Focus the element
  element.focus()

  // Get the native value setter
  const nativeInputValueSetter =
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set ||
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set

  // Clear existing value if requested
  if (clearFirst) {
    if (nativeInputValueSetter) {
      nativeInputValueSetter.call(element, "")
    }
    element.value = ""
    element.dispatchEvent(new Event("input", { bubbles: true }))
  }

  // Set the new value using native setter
  if (nativeInputValueSetter) {
    nativeInputValueSetter.call(element, value)
  } else {
    element.value = value
  }

  // Create and dispatch a proper input event
  const inputEvent = new InputEvent("input", {
    bubbles: true,
    cancelable: true,
    inputType: "insertText",
    data: value,
  })
  element.dispatchEvent(inputEvent)

  // Create and dispatch a proper change event
  const changeEvent = new Event("change", { bubbles: true })
  element.dispatchEvent(changeEvent)

  config.log(`Input simulated: "${value}"`, element)
}

/**
 * Simulate a keyboard event
 */
export function simulateKeyboard(
  element: Element,
  key: string,
  options: {
    ctrlKey?: boolean
    altKey?: boolean
    shiftKey?: boolean
    metaKey?: boolean
  } = {}
): void {
  const { ctrlKey = false, altKey = false, shiftKey = false, metaKey = false } = options

  const keyDownEvent = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ctrlKey,
    altKey,
    shiftKey,
    metaKey,
  })

  const keyUpEvent = new KeyboardEvent('keyup', {
    key,
    bubbles: true,
    cancelable: true,
    ctrlKey,
    altKey,
    shiftKey,
    metaKey,
  })

  element.dispatchEvent(keyDownEvent)
  element.dispatchEvent(keyUpEvent)

  config.log(`Keyboard event simulated: ${key}`, element)
}

/**
 * Wait for page to be ready
 */
export async function waitForPageLoad(): Promise<void> {
  return new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve()
    } else {
      const handleLoad = () => {
        window.removeEventListener('load', handleLoad)
        resolve()
      }
      window.addEventListener('load', handleLoad)
    }
  })
}

/**
 * Simple delay utility
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Find element by text content
 */
export function findElementByText(text: string, tagName?: string, exact: boolean = false): Element | null {
  const xpath = tagName
    ? `//${tagName}[${exact ? `text() = "${text}"` : `contains(text(), "${text}")`}]`
    : `//*[${exact ? `text() = "${text}"` : `contains(text(), "${text}")`}]`

  const result = document.evaluate(
    xpath,
    document,
    null,
    XPathResult.FIRST_ORDERED_NODE_TYPE,
    null
  )

  return result.singleNodeValue as Element | null
}

/**
 * Select an option from a dropdown by value
 */
export async function selectOption(element: Element, optionValue: string): Promise<void> {
  // If it's a native select element
  if (element instanceof HTMLSelectElement) {
    const option = Array.from(element.options).find((opt) => opt.value === optionValue)

    if (option) {
      element.value = optionValue
      element.dispatchEvent(new Event('change', { bubbles: true }))
      config.log(`Selected option value: ${optionValue}`)
      return
    } else {
      throw new Error(`Option with value "${optionValue}" not found in select element`)
    }
  }

  // For custom dropdowns, click to open
  element.scrollIntoView({ behavior: 'smooth', block: 'center' })
  await delay(200)
  simulateClick(element)
  await delay(300)

  // Try to find and click the option by value
  const selectors = [
    `[data-value="${optionValue}"]`,
    `[value="${optionValue}"]`,
    `option[value="${optionValue}"]`,
  ]

  for (const selector of selectors) {
    try {
      const option = await waitForSelector(selector, 1000)
      simulateClick(option)
      config.log(`Selected option value: ${optionValue}`)
      return
    } catch {
      continue
    }
  }

  throw new Error(`Could not find dropdown option with value: ${optionValue}`)
}

/**
 * Check a checkbox or radio button
 */
export async function checkElement(element: Element): Promise<void> {
  // Verify it's a checkbox or radio button
  if (element instanceof HTMLInputElement) {
    if (element.type !== 'checkbox' && element.type !== 'radio') {
      throw new Error(
        `Element is not a checkbox or radio button (type: ${element.type})`
      )
    }

    // Only check if not already checked
    if (!element.checked) {
      // Scroll into view
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      await delay(200)

      // Click to check
      simulateClick(element)

      // Dispatch change event
      element.dispatchEvent(new Event('change', { bubbles: true }))

      config.log(`Checkbox checked: ${element.id || element.name || element.value}`)
    } else {
      config.log(
        `Checkbox already checked: ${element.id || element.name || element.value}`
      )
    }
  } else {
    throw new Error('Element is not an input element')
  }
}

/**
 * Uncheck a checkbox
 */
export async function uncheckElement(element: Element): Promise<void> {
  // Verify it's a checkbox or radio button
  if (element instanceof HTMLInputElement) {
    if (element.type !== 'checkbox' && element.type !== 'radio') {
      throw new Error(
        `Element is not a checkbox or radio button (type: ${element.type})`
      )
    }

    // Only uncheck if currently checked
    if (element.checked) {
      // Scroll into view
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      await delay(200)

      // Click to uncheck
      simulateClick(element)

      // Dispatch change event
      element.dispatchEvent(new Event('change', { bubbles: true }))

      config.log(`Checkbox unchecked: ${element.id || element.name || element.value}`)
    } else {
      config.log(
        `Checkbox already unchecked: ${element.id || element.name || element.value}`
      )
    }
  } else {
    throw new Error('Element is not an input element')
  }
}

/**
 * Navigate to a path using configured router or native navigation
 */
export async function navigateTo(path: string, options?: NavigateOptions): Promise<void> {
  const router = getRouterAdapter()
  
  if (router.getCurrentPath() === path) {
    config.log(`Already at ${path}, skipping navigation`)
    return
  }

  await router.navigate(path)

  if (options?.waitForLoad !== false) {
    await waitForPageLoad()
  }

  await delay(config.getValue('defaultWait'))
}
