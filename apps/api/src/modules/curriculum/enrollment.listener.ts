import { DEFAULT_COURSE_SLUG, FIRST_BLOCK_NUMBER } from '../../config/constants.js';
import type { EventBus } from '../../shared/events.js';
import type { EnrollmentRepository } from './curriculum.repositories.js';

/** Dès que l'adresse est confirmée, l'apprenant est inscrit à la formation et le bloc 0 s'ouvre. */
export function registerEnrollmentListener(
  events: EventBus,
  enrollments: EnrollmentRepository,
): void {
  events.subscribe('UserEmailVerified', async ({ userId }) => {
    await enrollments.enroll(userId, DEFAULT_COURSE_SLUG, FIRST_BLOCK_NUMBER);
  });
}
