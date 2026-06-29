import { SetMetadata } from '@nestjs/common';

export const ACTIVITY_KEY = 'activity_action';
export const Activity = (action: string) =>
  SetMetadata(ACTIVITY_KEY, action);
