import type { DomainEvent, DomainEventType, EventBus, EventHandler } from '../shared/events.js';

/**
 * Bus d'événements dans le processus. Les réactions sont exécutées l'une après l'autre ;
 * l'échec d'une réaction est journalisé sans annuler l'action qui a publié l'événement.
 */
export class InMemoryEventBus implements EventBus {
  // Stockage non typé par type d'événement ; `subscribe` garantit la correspondance type ↔ réaction.
  private readonly handlers = new Map<DomainEventType, ((event: DomainEvent) => Promise<void>)[]>();

  subscribe<T extends DomainEventType>(type: T, handler: EventHandler<T>): void {
    const list = this.handlers.get(type) ?? [];
    list.push(handler as unknown as (event: DomainEvent) => Promise<void>);
    this.handlers.set(type, list);
  }

  async publish(event: DomainEvent): Promise<void> {
    for (const handler of this.handlers.get(event.type) ?? []) {
      try {
        await handler(event);
      } catch (error) {
        console.error(`[événements] Échec d'une réaction à ${event.type} :`, error);
      }
    }
  }
}
