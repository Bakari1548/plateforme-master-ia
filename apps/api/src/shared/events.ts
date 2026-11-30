/**
 * Événements métier (dossier de conception, « Modules de l'API ») : un module publie un fait,
 * d'autres réagissent, sans que les modules dépendent directement les uns des autres.
 */
export interface UserEmailVerifiedEvent {
  type: 'UserEmailVerified';
  userId: string;
  occurredAt: Date;
}

export type DomainEvent = UserEmailVerifiedEvent;
export type DomainEventType = DomainEvent['type'];
export type EventOf<T extends DomainEventType> = Extract<DomainEvent, { type: T }>;
export type EventHandler<T extends DomainEventType> = (event: EventOf<T>) => Promise<void>;

export interface EventBus {
  publish(event: DomainEvent): Promise<void>;
  subscribe<T extends DomainEventType>(type: T, handler: EventHandler<T>): void;
}
