import type { ExerciseDto, LessonDto, WeekDetail } from '@mia/shared';
import { LessonRenderer } from '../../components/LessonRenderer';
import { ReportButton } from '../revision/ReportButton';

/** Exercices corrigés : énoncé, correction repliée, et lien pour signaler une erreur. */
export function ExerciseList({
  exercises,
  firstNumber = 1,
  preview,
  headingLevel = 'h3',
}: {
  exercises: ExerciseDto[];
  /** Numéro du premier exercice affiché (la numérotation suit l'ordre de la semaine). */
  firstNumber?: number;
  preview: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  return (
    <ol className="flex flex-col gap-5">
      {exercises.map((exercise, index) => (
        <li key={exercise.id} className="rounded-2xl border border-line bg-surface p-5">
          <Heading className="font-display text-lg font-semibold">
            Exercice {firstNumber + index}
          </Heading>
          <LessonRenderer markdown={exercise.statementMarkdown} className="mt-2" />
          <details className="mt-4 rounded-xl bg-paper p-4">
            <summary className="min-h-8 cursor-pointer font-semibold text-accent">
              Voir la correction
            </summary>
            <LessonRenderer markdown={exercise.solutionMarkdown} className="mt-3" />
          </details>
          {preview ? null : (
            <div className="mt-2">
              <ReportButton target={{ exerciseId: exercise.id }} />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

export interface ExerciseGroup {
  /** Cours de rattachement ; null : exercices de la semaine sans cours. */
  lesson: LessonDto | null;
  exercises: ExerciseDto[];
  /** Numéro du premier exercice du groupe dans la semaine. */
  firstNumber: number;
}

/**
 * Exercices de la semaine, regroupés et numérotés dans l'ordre des cours, puis ceux sans cours :
 * « Exercice 3 » désigne le même exercice partout.
 */
export function groupExercises(week: Pick<WeekDetail, 'lessons' | 'exercises'>): ExerciseGroup[] {
  const groups: ExerciseGroup[] = [];
  let next = 1;
  const add = (lesson: LessonDto | null, exercises: ExerciseDto[]) => {
    if (exercises.length === 0) return;
    groups.push({ lesson, exercises, firstNumber: next });
    next += exercises.length;
  };
  for (const lesson of week.lessons) {
    add(
      lesson,
      week.exercises.filter((e) => e.lessonId === lesson.id),
    );
  }
  add(
    null,
    week.exercises.filter((e) => !week.lessons.some((l) => l.id === e.lessonId)),
  );
  return groups;
}
