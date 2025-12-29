export class Logger {
  private context: string;

  constructor(context: string = 'App') {
    this.context = context;
  }

  error(message: string, error?: Error | unknown): void {
    console.error(`[${this.context}] ERROR: ${message}`, error || '');
  }

  warn(message: string): void {
    console.warn(`[${this.context}] WARN: ${message}`);
  }

  info(message: string): void {
    console.log(`[${this.context}] ${message}`);
  }
}

