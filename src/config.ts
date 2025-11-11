import type { WebPilotConfig } from './types'

/**
 * Global configuration singleton for WebPilot
 */
class Config {
  private config: Required<WebPilotConfig> = {
    router: null,
    defaultWait: 100,
    log: false,
    timeout: 10000,
    errorHandler: (error: Error) => {
      console.error('[WebPilot Error]:', error)
    },
  }

  /**
   * Update configuration
   */
  set(options: Partial<WebPilotConfig>): void {
    this.config = { ...this.config, ...options }
  }

  /**
   * Get current configuration
   */
  get(): Required<WebPilotConfig> {
    return { ...this.config }
  }

  /**
   * Get a specific config value
   */
  getValue<K extends keyof WebPilotConfig>(key: K): Required<WebPilotConfig>[K] {
    return this.config[key]
  }

  /**
   * Reset to default configuration
   */
  reset(): void {
    this.config = {
      router: null,
      defaultWait: 100,
      log: false,
      timeout: 10000,
      errorHandler: (error: Error) => {
        console.error('[WebPilot Error]:', error)
      },
    }
  }

  /**
   * Log a message if logging is enabled
   */
  log(message: string, ...args: any[]): void {
    if (this.config.log) {
      console.log(`[WebPilot] ${message}`, ...args)
    }
  }
}

export const config = new Config()
