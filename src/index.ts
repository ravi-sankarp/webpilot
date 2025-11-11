/**
 * WebPilot - Framework-agnostic Browser Automation DSL
 * 
 * A lightweight, Cypress-style automation library that runs directly in the browser.
 * No runners, no frameworks, no dependencies.
 */

export { WebPilot, webpilot } from './webpilot'
export { config } from './config'
export type {
  WebPilotConfig,
  TypeOptions,
  ClickOptions,
  SelectOptions,
  TriggerOptions,
  NavigateOptions,
} from './types'
export type { RouterAdapter } from './router'
export { VueRouterAdapter, NativeRouterAdapter, getRouterAdapter } from './router'

// Default export for convenience
export { webpilot as default } from './webpilot'
