import type { WeekSummary } from '@mia/shared';
import { useMutation } from '@tanstack/react-query';
import { Alert, Button } from '../../components/ui';
import { contentAdminApi } from '../../services/curriculum-api';
import { useInvalidateCurriculum } from '../curriculum/use-curriculum';

/** Publier une semaine (ou la repasser en brouillon) en un clic. */
export function WeekPublishButton({
  week,
  className = '',
}: {
  week: Pick<WeekSummary, 'id' | 'number' | 'status'>;
  className?: string;
}) {
  const invalidate = useInvalidateCurriculum();
  const published = week.status === 'PUBLISHED';
  const toggle = useMutation({
    mutationFn: () =>
      contentAdminApi.updateWeek(week.id, { status: published ? 'DRAFT' : 'PUBLISHED' }),
    onSuccess: () => invalidate(),
  });

  return (
    <span className={`inline-flex flex-col items-end gap-1 ${className}`}>
      <Button
        variant={published ? 'secondary' : 'primary'}
        className="min-h-10 px-3 text-sm"
        loading={toggle.isPending}
        onClick={() => toggle.mutate()}
        aria-label={`${published ? 'Repasser en brouillon' : 'Publier'} la semaine ${week.number}`}
      >
        {published ? 'Repasser en brouillon' : 'Publier'}
      </Button>
      {toggle.error ? <Alert tone="error">{toggle.error.message}</Alert> : null}
    </span>
  );
}
