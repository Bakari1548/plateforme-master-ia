import {
  DEFAULT_COURSE_SLUG,
  type BlockNotesDto,
  type ContentReportDto,
  type ContentReportInput,
  type ContentReportResolution,
  type ContentReportStatus,
  type NoteDto,
} from '@mia/shared';
import { apiRequest } from './api-client';

export const notesApi = {
  get: (weekId: string) => apiRequest<NoteDto>('GET', `/weeks/${weekId}/note`),
  save: (weekId: string, contentMarkdown: string) =>
    apiRequest<NoteDto>('PUT', `/weeks/${weekId}/note`, { contentMarkdown }),
  forBlock: (blockNumber: number) =>
    apiRequest<BlockNotesDto>('GET', `/courses/${DEFAULT_COURSE_SLUG}/blocks/${blockNumber}/notes`),
};

export const reportsApi = {
  create: (input: ContentReportInput) => apiRequest<{ id: string }>('POST', '/reports', input),
};

export const reportAdminApi = {
  list: (status: ContentReportStatus | null) =>
    apiRequest<ContentReportDto[]>('GET', `/admin/reports${status ? `?status=${status}` : ''}`),
  resolve: (id: string, input: ContentReportResolution) =>
    apiRequest<ContentReportDto>('PATCH', `/admin/reports/${id}`, input),
};
