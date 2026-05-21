export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LoggerOptions {
  level?: LogLevel
  enabled?: boolean
}

class Logger {
  private level: LogLevel
  private enabled: boolean

  constructor(options: LoggerOptions = {}) {
    this.level = options.level || 'info'
    this.enabled = options.enabled ?? true
  }

  private shouldLog(level: LogLevel): boolean {
    if (!this.enabled) return false
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error']
    return levels.indexOf(level) >= levels.indexOf(this.level)
  }

  private formatMessage(level: LogLevel, message: string, ...args: unknown[]): string {
    const timestamp = new Date().toISOString()
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`
    const formattedArgs = args.length > 0 ? `\n${JSON.stringify(args, null, 2)}` : ''
    return `${prefix} ${message}${formattedArgs}`
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.shouldLog('debug')) {
      console.debug(this.formatMessage('debug', message, ...args))
    }
  }

  info(message: string, ...args: unknown[]): void {
    if (this.shouldLog('info')) {
      console.info(this.formatMessage('info', message, ...args))
    }
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('warn', message, ...args))
    }
  }

  error(message: string, ...args: unknown[]): void {
    if (this.shouldLog('error')) {
      console.error(this.formatMessage('error', message, ...args))
    }
  }

  setLevel(level: LogLevel): void {
    this.level = level
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled
  }
}

export const logger = new Logger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  enabled: process.env.NODE_ENV !== 'production'
})

export function createLogger(options: LoggerOptions = {}): Logger {
  return new Logger(options)
}
