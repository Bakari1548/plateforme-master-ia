import type { CourseOverview, WeekSummary } from '@mia/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { curriculumApi } from '../../services/curriculum-api';

export const courseKey = (preview: boolean) => ['curriculum', 'course', preview] as const;
export const weekKey = (number: number, preview: boolean) =>
  ['curriculum', 'week', number, preview] as const;

/** `preview` : vue d'administration (brouillons, tous les blocs ouverts). */
export function useCourse({ preview = false } = {}) {
  return useQuery({ queryKey: courseKey(preview), queryFn: () => curriculumApi.overview(preview) });
}

export function useWeek(number: number, { preview = false } = {}) {
  return useQuery({
    queryKey: weekKey(number, preview),
    queryFn: () => curriculumApi.week(number, preview),
    enabled: Number.isInteger(number) && number > 0,
    retry: false,
  });
}

/** Après une modification d'administration : rafraîchit le parcours et les semaines en cache. */
export function useInvalidateCurriculum() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['curriculum'] });
}

/** Semaine à reprendre : la première non terminée d'un bloc ouvert. */
export function nextWeekToStudy(course: CourseOverview): WeekSummary | null {
  for (const block of course.blocks) {
    if (block.state !== 'OPEN') continue;
    const week = block.weeks.find((w) => !w.completed);
    if (week) return week;
  }
  return null;
}
