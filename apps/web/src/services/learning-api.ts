import type {
  AdminQuiz,
  AnswerValue,
  AttemptResult,
  HistoryEntry,
  QuestionInput,
  QuizInfo,
  QuizSettingsInput,
  StartedAttempt,
  WeekProgressDto,
} from '@mia/shared';
import { apiRequest } from './api-client';

/** Travail de l'apprenant : quiz, tentatives, TP, historique. */
export const learningApi = {
  weekQuiz: (weekId: string) => apiRequest<QuizInfo | null>('GET', `/weeks/${weekId}/quiz`),
  startAttempt: (assessmentId: string) =>
    apiRequest<StartedAttempt>('POST', `/assessments/${assessmentId}/attempts`),
  submitAttempt: (
    attemptId: string,
    answers: { questionId: string; answer: AnswerValue | null }[],
  ) => apiRequest<AttemptResult>('POST', `/attempts/${attemptId}/submit`, { answers }),
  attempt: (attemptId: string) => apiRequest<AttemptResult>('GET', `/attempts/${attemptId}`),
  history: () => apiRequest<HistoryEntry[]>('GET', '/me/history'),
  setLabDone: (weekId: string, done: boolean) =>
    apiRequest<WeekProgressDto>('PUT', `/weeks/${weekId}/lab`, { done }),
};

/** Administration du quiz d'une semaine (ADM-02). Chaque appel renvoie le quiz à jour. */
export const quizAdminApi = {
  get: (weekId: string) => apiRequest<AdminQuiz>('GET', `/admin/weeks/${weekId}/quiz`),
  updateSettings: (weekId: string, input: QuizSettingsInput) =>
    apiRequest<AdminQuiz>('PATCH', `/admin/weeks/${weekId}/quiz`, input),
  addQuestion: (weekId: string, input: QuestionInput) =>
    apiRequest<AdminQuiz>('POST', `/admin/weeks/${weekId}/quiz/questions`, input),
  updateQuestion: (id: string, input: QuestionInput) =>
    apiRequest<AdminQuiz>('PATCH', `/admin/questions/${id}`, input),
  removeQuestion: (id: string) => apiRequest<AdminQuiz>('DELETE', `/admin/questions/${id}`),
};
