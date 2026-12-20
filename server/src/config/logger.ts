import { redactSecrets, redactString } from './redact.js';

export { redactSecrets, redactString };

export type LogLevel = 'info' | 'warn' | 'error';

export type LogWriter = (line: string, level: LogLevel) => void;

export interface ILogger {
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

function defaultWriter(line: string, level: LogLevel): void {
  const stream = level === 'error' ? process.stderr : process.stdout;
  stream.write(`${line}\n`);
}

export function createLogger(writer: LogWriter = defaultWriter): ILogger {
  function log(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
    const entry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
      message: redactString(message),
    };
    if (meta !== undefined) {
      entry.meta = redactSecrets(meta);
    }
    writer(JSON.stringify(entry), level);
  }

  return {
    info: (message, meta) => log('info', message, meta),
    warn: (message, meta) => log('warn', message, meta),
    error: (message, meta) => log('error', message, meta),
  };
}
