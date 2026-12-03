import type { WeekDetail } from '@mia/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { learningApi } from '../../services/learning-api';
import { weekKey } from './use-curriculum';

/**
 * Marque un cours comme terminé (ou non). La semaine en cache est mise à jour tout de suite avec
 * l'avancement renvoyé, puis le parcours est rafraîchi (semaine terminée, coches).
 */
export function useSetLessonDone(week: Pick<WeekDetail, 'number'>, lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (done: boolean) => learningApi.setLessonDone(lessonId, done),
    onSuccess: async (progress, done) => {
      queryClient.setQueryData<WeekDetail>(weekKey(week.number, false), (current) =>
        current
          ? {
              ...current,
              progress,
              lessons: current.lessons.map((l) =>
                l.id === lessonId ? { ...l, completed: done } : l,
              ),
            }
          : current,
      );
      await queryClient.invalidateQueries({ queryKey: ['curriculum'] });
    },
  });
}

/** « 45 min », « 1 h 30 ». */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`;
}
