import { LoggerService, Injectable } from '@nestjs/common';
import * as winston from 'winston';
import { winstonConfig } from '../../config/winston.config';

@Injectable()
export class AppLogger implements LoggerService {
  private logger: winston.Logger;

  constructor() {
    this.logger = winston.createLogger(winstonConfig);
  }

  // Replaces logger.log()
  log(message: string, context?: string) {
    this.logger.info(message, { context });
  }

  // Replaces logger.error()
  error(message: string, trace?: string, context?: string) {
    this.logger.error(message, { trace, context });
  }

  // Replaces logger.warn()
  warn(message: string, context?: string) {
    this.logger.warn(message, { context });
  }

  // Replaces logger.debug()
  debug(message: string, context?: string) {
    this.logger.debug(message, { context });
  }

  // Replaces logger.verbose()
  verbose(message: string, context?: string) {
    this.logger.verbose(message, { context });
  }
}