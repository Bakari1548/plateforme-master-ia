import type {
  AdminProject,
  CourseSettingsInput,
  CriterionInput,
  ProjectDto,
  ProjectInput,
  ReviewInput,
  ReviewMode,
  ReviewerQueueItem,
  ReviewerSubmissionDto,
  SubmissionInput,
} from '@mia/shared';
import { apiRequest, apiUpload, apiUrl } from './api-client';

/** Projets côté apprenant : chaque appel renvoie le projet à jour avec mes versions. */
export const projectsApi = {
  get: (id: string) => apiRequest<ProjectDto>('GET', `/projects/${id}`),
  createSubmission: (projectId: string, input: SubmissionInput) =>
    apiRequest<ProjectDto>('POST', `/projects/${projectId}/submissions`, input),
  updateSubmission: (id: string, input: SubmissionInput) =>
    apiRequest<ProjectDto>('PATCH', `/submissions/${id}`, input),
  uploadReport: (id: string, file: File) =>
    apiUpload<ProjectDto>('PUT', `/submissions/${id}/report`, file, 'application/pdf'),
  reportUrl: (id: string) => apiUrl(`/submissions/${id}/report`),
  saveSelfReview: (id: string, input: ReviewInput) =>
    apiRequest<ProjectDto>('POST', `/submissions/${id}/self-review`, input),
  submit: (id: string) => apiRequest<ProjectDto>('POST', `/submissions/${id}/submit`),
};

/** Correction des projets (correcteurs et administrateurs). */
export const reviewerApi = {
  queue: () => apiRequest<ReviewerQueueItem[]>('GET', '/reviewer/submissions'),
  get: (id: string) => apiRequest<ReviewerSubmissionDto>('GET', `/reviewer/submissions/${id}`),
  claim: (id: string) => apiRequest<ReviewerSubmissionDto>('POST', `/submissions/${id}/claim`),
  review: (id: string, input: ReviewInput) =>
    apiRequest<ReviewerSubmissionDto>('POST', `/submissions/${id}/reviews`, input),
};

/** Administration des projets, des grilles et du mode de correction. */
export const projectAdminApi = {
  getForBlock: (blockId: string) =>
    apiRequest<AdminProject | null>('GET', `/admin/blocks/${blockId}/project`),
  saveForBlock: (blockId: string, input: ProjectInput) =>
    apiRequest<AdminProject>('PUT', `/admin/blocks/${blockId}/project`, input),
  replaceCriteria: (projectId: string, criteria: CriterionInput[]) =>
    apiRequest<AdminProject>('PUT', `/admin/projects/${projectId}/criteria`, { criteria }),
  getSettings: () => apiRequest<{ reviewMode: ReviewMode }>('GET', '/admin/settings'),
  updateSettings: (input: CourseSettingsInput) =>
    apiRequest<{ reviewMode: ReviewMode }>('PATCH', '/admin/settings', input),
};
