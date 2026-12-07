import type { HassEntity } from './types';

/** Whether an entity exists and carries a usable state. */
export function isAvailable(entity?: HassEntity | null): boolean {
  return !!entity && entity.state !== 'unknown' && entity.state !== 'unavailable';
}
