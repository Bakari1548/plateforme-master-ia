import { describe, expect, it, vi } from 'vitest';
import { InMemoryEventBus } from './in-memory-event-bus.js';

const event = { type: 'UserEmailVerified' as const, userId: 'u1', occurredAt: new Date() };

describe('InMemoryEventBus', () => {
  it('appelle chaque réaction abonnée, dans l’ordre', async () => {
    const bus = new InMemoryEventBus();
    const calls: string[] = [];
    bus.subscribe('UserEmailVerified', async () => void calls.push('a'));
    bus.subscribe('UserEmailVerified', async () => void calls.push('b'));
    await bus.publish(event);
    expect(calls).toEqual(['a', 'b']);
  });

  it('l’échec d’une réaction n’empêche ni les suivantes ni l’action qui publie', async () => {
    const bus = new InMemoryEventBus();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const after = vi.fn(async () => undefined);
    bus.subscribe('UserEmailVerified', async () => {
      throw new Error('boum');
    });
    bus.subscribe('UserEmailVerified', after);
    await expect(bus.publish(event)).resolves.toBeUndefined();
    expect(after).toHaveBeenCalledOnce();
  });
});
