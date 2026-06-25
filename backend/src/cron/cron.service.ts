import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class CronService {
  constructor() {}

  @Cron(CronExpression.EVERY_DAY_AT_10PM) // Every day at 10 PM
  async handleCron() {
    console.log('Running scheduled task at 10 PM every weekday');
  }
}
