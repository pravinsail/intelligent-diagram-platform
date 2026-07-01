import winston from 'winston';
import { v4 as uuidv4 } from 'uuid';

export interface LogContext {
  requestId?: string;
  userId?: string;
  service?: string;
  operation?: string;
  [key: string]: any;
}

export class Logger {
  private winston: winston.Logger;

  constructor(service: string, level: string = 'info') {
    this.winston = winston.createLogger({
      level,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service },
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          ),
        }),
      ],
    });
  }

  info(message: string, context?: LogContext): void {
    this.winston.info(message, context);
  }

  error(message: string, error?: Error, context?: LogContext): void {
    this.winston.error(message, { error: error?.stack, ...context });
  }

  warn(message: string, context?: LogContext): void {
    this.winston.warn(message, context);
  }

  debug(message: string, context?: LogContext): void {
    this.winston.debug(message, context);
  }

  child(context: LogContext): Logger {
    const childLogger = new Logger(this.winston.defaultMeta?.service || 'unknown');
    childLogger.winston = this.winston.child(context);
    return childLogger;
  }
}

export const createLogger = (service: string, level?: string): Logger => {
  return new Logger(service, level);
};

export const createRequestLogger = (service: string): Logger => {
  return new Logger(service).child({ requestId: uuidv4() });
};
