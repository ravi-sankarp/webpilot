/**
 * Configuration options for WebPilot
 */
export interface WebPilotConfig {
  /** Optional router instance (VueRouter, ReactRouter, etc.) */
  router?: any
  /** Default wait time between actions in milliseconds */
  defaultWait?: number
  /** Enable console logging */
  log?: boolean
  /** Timeout for element queries in milliseconds */
  timeout?: number
  /** Global error handler */
  errorHandler?: (error: Error) => void
}

/**
 * Options for typing text into elements
 */
export interface TypeOptions {
  /** Delay between keystrokes in milliseconds */
  delay?: number
  /** Clear existing value before typing */
  clearFirst?: boolean
}

/**
 * Options for clicking elements
 */
export interface ClickOptions {
  /** Delay between mouse events in milliseconds */
  delay?: number
  /** Perform a double click */
  doubleClick?: boolean
  /** Force click even if element is not visible */
  force?: boolean
}

/**
 * Options for selecting from dropdowns
 */
export interface SelectOptions {
  /** Whether to match by value instead of text */
  isValue?: boolean
}

/**
 * Options for keyboard triggers
 */
export interface TriggerOptions {
  /** Ctrl/Cmd key modifier */
  ctrlKey?: boolean
  /** Alt/Option key modifier */
  altKey?: boolean
  /** Shift key modifier */
  shiftKey?: boolean
  /** Meta/Command key modifier */
  metaKey?: boolean
}

/**
 * Navigation options
 */
export interface NavigateOptions {
  /** Wait for navigation to complete */
  waitForLoad?: boolean
  /** Timeout for navigation in milliseconds */
  timeout?: number
}
