import type { AnswerValue } from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { learningApi } from '../../services/learning-api';

export const quizKey = (weekId: string) => ['quiz', 'week', weekId] as const;
export const historyKey = ['quiz', 'history'] as const;

export function useWeekQuiz(weekId: string | undefined) {
  return useQuery({
    queryKey: quizKey(weekId ?? ''),
    queryFn: () => learningApi.weekQuiz(weekId!),
    enabled: Boolean(weekId),
  });
}

export function useAttemptResult(attemptId: string | undefined) {
  return useQuery({
    queryKey: ['quiz', 'attempt', attemptId],
    queryFn: () => learningApi.attempt(attemptId!),
    enabled: Boolean(attemptId),
    retry: false,
  });
}

export function useHistory() {
  return useQuery({ queryKey: historyKey, queryFn: learningApi.history });
}

export function useStartAttempt() {
  return useMutation({ mutationFn: learningApi.startAttempt });
}

export function useResumeAttempt() {
  return useMutation({ mutationFn: learningApi.resumeAttempt });
}

export function useDiagnostic() {
  return useQuery({
    queryKey: ['quiz', 'diagnostic'],
    queryFn: learningApi.diagnostic,
    retry: false,
  });
}

export function useExam(blockNumber: number) {
  return useQuery({
    queryKey: ['quiz', 'exam', blockNumber],
    queryFn: () => learningApi.exam(blockNumber),
    enabled: Number.isInteger(blockNumber) && blockNumber >= 0,
    retry: false,
  });
}

/** Après une correction : le quiz, l'historique et la progression du parcours changent. */
function useRefreshAfterProgress() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['quiz'] }),
      queryClient.invalidateQueries({ queryKey: ['curriculum'] }),
    ]);
}

export function useSubmitAttempt() {
  const refresh = useRefreshAfterProgress();
  return useMutation({
    mutationFn: (input: {
      attemptId: string;
      answers: { questionId: string; answer: AnswerValue | null }[];
    }) => learningApi.submitAttempt(input.attemptId, input.answers),
    onSuccess: () => refresh(),
  });
}

export function useSetLabDone(weekId: string) {
  const refresh = useRefreshAfterProgress();
  return useMutation({
    mutationFn: (done: boolean) => learningApi.setLabDone(weekId, done),
    onSuccess: () => refresh(),
  });
}

const dateTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
/** Date et heure à la française, dans le fuseau du navigateur. */
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

/** Score affiché à la française : 66,7 %. */
export const formatScore = (score: number) =>
  `${score.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
