import {
  DEFAULT_COURSE_SLUG,
  type AdminAssessment,
  type AnswerValue,
  type AssessmentSettingsInput,
  type AttemptResult,
  type DiagnosticInfo,
  type ExamInfo,
  type HistoryEntry,
  type LearnerSummary,
  type QuestionInput,
  type QuizInfo,
  type StartedAttempt,
  type WeekProgressDto,
} from '@mia/shared';
import { apiRequest } from './api-client';

const course = `/courses/${DEFAULT_COURSE_SLUG}`;

/** Travail de l'apprenant : quiz, diagnostic, examens, tentatives, TP, historique. */
export const learningApi = {
  weekQuiz: (weekId: string) => apiRequest<QuizInfo | null>('GET', `/weeks/${weekId}/quiz`),
  diagnostic: () => apiRequest<DiagnosticInfo>('GET', `${course}/diagnostic`),
  exam: (blockNumber: number) =>
    apiRequest<ExamInfo>('GET', `${course}/blocks/${blockNumber}/exam`),
  /** Démarre une tentative, ou reprend celle qui est en cours. */
  startAttempt: (assessmentId: string) =>
    apiRequest<StartedAttempt>('POST', `/assessments/${assessmentId}/attempts`),
  resumeAttempt: (attemptId: string) =>
    apiRequest<StartedAttempt>('GET', `/attempts/${attemptId}/questions`),
  saveAnswer: (attemptId: string, questionId: string, answer: AnswerValue | null) =>
    apiRequest<void>('PUT', `/attempts/${attemptId}/answers/${questionId}`, { answer }),
  submitAttempt: (
    attemptId: string,
    answers: { questionId: string; answer: AnswerValue | null }[],
  ) => apiRequest<AttemptResult>('POST', `/attempts/${attemptId}/submit`, { answers }),
  attempt: (attemptId: string) => apiRequest<AttemptResult>('GET', `/attempts/${attemptId}`),
  history: () => apiRequest<HistoryEntry[]>('GET', '/me/history'),
  setLabDone: (weekId: string, done: boolean) =>
    apiRequest<WeekProgressDto>('PUT', `/weeks/${weekId}/lab`, { done }),
  setLessonDone: (lessonId: string, done: boolean) =>
    apiRequest<WeekProgressDto>('PUT', `/lessons/${lessonId}/progress`, { done }),
};

/** Évaluation administrée : quiz d'une semaine, test de diagnostic, examen d'un bloc. */
export type EvaluationTarget =
  | { kind: 'WEEK_QUIZ'; weekId: string }
  | { kind: 'DIAGNOSTIC' }
  | { kind: 'BLOCK_EXAM'; blockId: string };

const targetPath = (target: EvaluationTarget) =>
  target.kind === 'WEEK_QUIZ'
    ? `/admin/weeks/${target.weekId}/quiz`
    : target.kind === 'DIAGNOSTIC'
      ? '/admin/diagnostic'
      : `/admin/blocks/${target.blockId}/exam`;

/** Administration des évaluations (ADM-02). Chaque appel renvoie l'évaluation à jour. */
export const evaluationAdminApi = {
  get: (target: EvaluationTarget) => apiRequest<AdminAssessment>('GET', targetPath(target)),
  updateSettings: (target: EvaluationTarget, input: AssessmentSettingsInput) =>
    apiRequest<AdminAssessment>('PATCH', targetPath(target), input),
  addQuestion: (target: EvaluationTarget, input: QuestionInput) =>
    apiRequest<AdminAssessment>('POST', `${targetPath(target)}/questions`, input),
  updateQuestion: (id: string, input: QuestionInput) =>
    apiRequest<AdminAssessment>('PATCH', `/admin/questions/${id}`, input),
  removeQuestion: (id: string) => apiRequest<AdminAssessment>('DELETE', `/admin/questions/${id}`),
};

/** Suivi des apprenants et ouverture manuelle d'un bloc (RG-11). */
export const learnersAdminApi = {
  list: () => apiRequest<LearnerSummary[]>('GET', '/admin/learners'),
  unlock: (userId: string, blockNumber: number) =>
    apiRequest<{ created: boolean }>('POST', `/admin/users/${userId}/unlocks`, { blockNumber }),
};
