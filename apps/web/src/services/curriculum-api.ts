import {
  DEFAULT_COURSE_SLUG,
  type BlockUpdateInput,
  type ContentBundle,
  type CourseOverview,
  type ExerciseDto,
  type ExerciseInput,
  type LessonDto,
  type LessonInput,
  type ImportReport,
  type ResourceDto,
  type ResourceInput,
  type WeekCreateInput,
  type WeekDetail,
  type WeekUpdateInput,
} from '@mia/shared';
import { apiRequest } from './api-client';

const course = `/courses/${DEFAULT_COURSE_SLUG}`;

/** `preview` : vue complète (brouillons, tous les blocs), accordée aux administrateurs seulement. */
const query = (preview: boolean) => (preview ? '?preview=true' : '');

export const curriculumApi = {
  overview: (preview = false) => apiRequest<CourseOverview>('GET', `${course}${query(preview)}`),
  week: (number: number, preview = false) =>
    apiRequest<WeekDetail>('GET', `${course}/weeks/${number}${query(preview)}`),
};

export interface AuditLogEntry {
  id: string;
  /** Nuls quand le compte de l'auteur a été supprimé. */
  actorId: string | null;
  actorName: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown>;
  createdAt: string;
}

/** Administration du contenu (ADM-01, ADM-05, NF-03). */
export const contentAdminApi = {
  updateBlock: (id: string, input: BlockUpdateInput) =>
    apiRequest<void>('PATCH', `/admin/blocks/${id}`, input),
  createWeek: (input: WeekCreateInput) => apiRequest<{ id: string }>('POST', '/admin/weeks', input),
  updateWeek: (id: string, input: WeekUpdateInput) =>
    apiRequest<void>('PATCH', `/admin/weeks/${id}`, input),
  deleteWeek: (id: string) => apiRequest<void>('DELETE', `/admin/weeks/${id}`),
  addResource: (weekId: string, input: ResourceInput) =>
    apiRequest<ResourceDto>('POST', `/admin/weeks/${weekId}/resources`, input),
  deleteResource: (id: string) => apiRequest<void>('DELETE', `/admin/resources/${id}`),
  addLesson: (weekId: string, input: LessonInput) =>
    apiRequest<Omit<LessonDto, 'completed'>>('POST', `/admin/weeks/${weekId}/lessons`, input),
  updateLesson: (id: string, input: LessonInput) =>
    apiRequest<Omit<LessonDto, 'completed'>>('PATCH', `/admin/lessons/${id}`, input),
  deleteLesson: (id: string) => apiRequest<void>('DELETE', `/admin/lessons/${id}`),
  reorderLessons: (weekId: string, lessonIds: string[]) =>
    apiRequest<void>('PUT', `/admin/weeks/${weekId}/lessons/order`, { lessonIds }),
  addExercise: (weekId: string, input: ExerciseInput) =>
    apiRequest<ExerciseDto>('POST', `/admin/weeks/${weekId}/exercises`, input),
  updateExercise: (id: string, input: ExerciseInput) =>
    apiRequest<ExerciseDto>('PATCH', `/admin/exercises/${id}`, input),
  deleteExercise: (id: string) => apiRequest<void>('DELETE', `/admin/exercises/${id}`),
  importContent: (bundle: ContentBundle, dryRun: boolean) =>
    apiRequest<ImportReport>('POST', '/admin/import', { bundle, dryRun }),
  auditLogs: () => apiRequest<AuditLogEntry[]>('GET', '/admin/audit-logs'),
};
