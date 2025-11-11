import type { Router } from 'vue-router'
import { config } from './config'

/**
 * Router adapter interface
 */
export interface RouterAdapter {
  navigate(path: string): Promise<void>
  getCurrentPath(): string
}

/**
 * Vue Router adapter
 */
export class VueRouterAdapter implements RouterAdapter {
  constructor(private router: Router) {}

  async navigate(path: string): Promise<void> {
    config.log(`Navigating to: ${path} (Vue Router)`)
    await this.router.push(path)
    // Wait a bit for Vue to update the DOM
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  getCurrentPath(): string {
    return this.router.currentRoute.value.path
  }
}

/**
 * Fallback router using native browser APIs
 */
export class NativeRouterAdapter implements RouterAdapter {
  async navigate(path: string): Promise<void> {
    config.log(`Navigating to: ${path} (Native History API)`)
    
    if (window.location.pathname === path) {
      return
    }

    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
    
    // Small delay to let the app react to the popstate event
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  getCurrentPath(): string {
    return window.location.pathname
  }
}

/**
 * Get the appropriate router adapter based on configuration
 */
export function getRouterAdapter(): RouterAdapter {
  const router = config.getValue('router')

  // Check if it's a Vue Router instance
  if (router && typeof router.push === 'function' && router.currentRoute) {
    return new VueRouterAdapter(router)
  }

  // Fallback to native browser navigation
  return new NativeRouterAdapter()
}
