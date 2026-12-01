/**
 * Événements métier (dossier de conception, « Modules de l'API ») : un module publie un fait,
 * d'autres réagissent, sans que les modules dépendent directement les uns des autres.
 */
export interface UserEmailVerifiedEvent {
  type: 'UserEmailVerified';
  userId: string;
  occurredAt: Date;
}

/** Un quiz hebdomadaire vient d'être corrigé (écouté par la progression). */
export interface QuizCompletedEvent {
  type: 'QuizCompleted';
  userId: string;
  weekId: string;
  scorePercent: number;
  passed: boolean;
  occurredAt: Date;
}

/** Le test de diagnostic vient d'être corrigé (écouté par l'ouverture des blocs : RG-10). */
export interface DiagnosticCompletedEvent {
  type: 'DiagnosticCompleted';
  userId: string;
  occurredAt: Date;
}

/** Un examen de bilan vient d'être réussi (écouté par l'ouverture des blocs : RG-10). */
export interface ExamPassedEvent {
  type: 'ExamPassed';
  userId: string;
  blockId: string;
  occurredAt: Date;
}

/** Un dépôt de projet vient d'être envoyé pour correction (écouté par les notifications). */
export interface SubmissionSubmittedEvent {
  type: 'SubmissionSubmitted';
  submissionId: string;
  userId: string;
  occurredAt: Date;
}

/**
 * Un dépôt vient d'être évalué : par un correcteur, ou par l'auto-évaluation en mode solo.
 * Écouté par les notifications et par l'ouverture des blocs (RG-10).
 */
export interface SubmissionReviewedEvent {
  type: 'SubmissionReviewed';
  submissionId: string;
  userId: string;
  blockId: string;
  decision: 'VALIDATED' | 'CHANGES_REQUESTED';
  decidedBy: 'SELF' | 'REVIEWER';
  occurredAt: Date;
}

/** Un apprenant a signalé une erreur dans le contenu (PAR-06) : les administrateurs sont prévenus. */
export interface ContentReportedEvent {
  type: 'ContentReported';
  reportId: string;
  userId: string;
  occurredAt: Date;
}

export type DomainEvent =
  | UserEmailVerifiedEvent
  | QuizCompletedEvent
  | DiagnosticCompletedEvent
  | ExamPassedEvent
  | SubmissionSubmittedEvent
  | SubmissionReviewedEvent
  | ContentReportedEvent;
export type DomainEventType = DomainEvent['type'];
export type EventOf<T extends DomainEventType> = Extract<DomainEvent, { type: T }>;
export type EventHandler<T extends DomainEventType> = (event: EventOf<T>) => Promise<void>;

export interface EventBus {
  publish(event: DomainEvent): Promise<void>;
  subscribe<T extends DomainEventType>(type: T, handler: EventHandler<T>): void;
}
