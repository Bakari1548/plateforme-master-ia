import type { Clock } from '../shared/ports.js';

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
