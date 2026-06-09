import { ActivityLogger } from '../interfaces/activity-logger.interface';

export class NoopActivityLogger implements ActivityLogger {
  async log() {
    return;
  }
}
