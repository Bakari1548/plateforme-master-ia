import type { CurrentUser } from '@mia/shared';
import { describe, expect, it } from 'vitest';
import { ForbiddenError, NotFoundError } from '../../shared/errors.js';
import type { CourseReadRepository, LearnerProgressReader } from './curriculum.repositories.js';
import { CurriculumService } from './curriculum.service.js';
import type { BlockRecord, WeekDetailRecord } from './curriculum.types.js';

const course = { id: 'c1', slug: 'parcours', title: 'Parcours', description: '' };

const week = (id: string, number: number, status: 'DRAFT' | 'PUBLISHED' = 'PUBLISHED') => ({
  id,
  number,
  title: `Semaine ${number}`,
  estimatedHours: 10,
  status,
});

const blocks: BlockRecord[] = [
  {
    id: 'b0',
    number: 0,
    title: 'Bloc 0',
    objective: '',
    hasProject: false,
    status: 'PUBLISHED',
    hasExam: false,
    hasDiagnostic: true,
    project: null,
    weeks: [week('w1', 1), week('w2', 2, 'DRAFT')],
  },
  {
    id: 'b1',
    number: 1,
    title: 'Bloc 1',
    objective: '',
    hasProject: false,
    status: 'PUBLISHED',
    hasExam: true,
    hasDiagnostic: false,
    project: { id: 'p1', title: 'Projet du bloc 1' },
    weeks: [week('w3', 3)],
  },
  {
    id: 'b2',
    number: 2,
    title: 'Bloc 2',
    objective: '',
    hasProject: true,
    status: 'DRAFT',
    hasExam: false,
    hasDiagnostic: false,
    project: null,
    weeks: [week('w15', 15)],
  },
];

function detail(number: number): WeekDetailRecord | null {
  for (const block of blocks) {
    const w = block.weeks.find((x) => x.number === number);
    if (w) {
      return {
        ...w,
        objective: '',
        lessons: [
          {
            id: `${w.id}-l1`,
            position: 1,
            title: 'Cours 1',
            estimatedMinutes: 30,
            audio: null,
            video: null,
            contentMarkdown: '# Leçon',
            version: 1,
          },
        ],
        labMarkdown: '',
        version: 1,
        updatedAt: new Date(),
        block: { id: block.id, number: block.number, title: block.title, status: block.status },
        resources: [],
        exercises: [],
      };
    }
  }
  return null;
}

const blockRef = (b: BlockRecord | undefined) =>
  b
    ? {
        id: b.id,
        number: b.number,
        status: b.status,
        hasProject: b.hasProject,
        courseId: course.id,
      }
    : null;

function service(unlocked: string[] = [], completed: string[] = [], passedExams: string[] = []) {
  const courses: CourseReadRepository = {
    findCourse: async (slug) => (slug === course.slug ? course : null),
    listBlocksWithWeeks: async () => blocks,
    findWeekByNumber: async (_c, n) => detail(n),
    findWeekRefById: async (id) => {
      const block = blocks.find((b) => b.weeks.some((w) => w.id === id));
      const w = block?.weeks.find((x) => x.id === id);
      return block && w
        ? {
            id: w.id,
            number: w.number,
            status: w.status,
            courseId: course.id,
            block: { id: block.id, number: block.number, status: block.status },
          }
        : null;
    },
    hasPublishedQuiz: async (weekId) => weekId === 'w1',
    findBlockRef: async (id) => blockRef(blocks.find((b) => b.id === id)),
    findBlockByNumber: async (_c, n) => blockRef(blocks.find((b) => b.number === n)),
  };
  const progress: LearnerProgressReader = {
    unlockedBlockIds: async () => new Set(unlocked),
    completedWeekIds: async () => new Set(completed),
    weekProgress: async (_u, weekId) =>
      completed.includes(weekId)
        ? { labDone: true, quizPassed: true, bestQuizScore: 90, completedAt: new Date() }
        : null,
    completedLessonIds: async (_u, weekId) =>
      new Set(completed.includes(weekId) ? [`${weekId}-l1`] : []),
    evaluationState: async () => ({
      diagnosticDone: passedExams.length > 0,
      passedExamBlockIds: new Set(passedExams),
      submissionStatusByProject: new Map([['p1', 'IN_REVIEW' as const]]),
    }),
  };
  return new CurriculumService(courses, progress);
}

const learner: CurrentUser = {
  id: 'u1',
  name: 'Awa',
  email: 'a@b.sn',
  roles: ['LEARNER'],
  emailVerified: true,
};
const admin: CurrentUser = { ...learner, id: 'u2', roles: ['LEARNER', 'ADMIN'] };

describe('CurriculumService.getOverview', () => {
  it('un apprenant voit le bloc 0 ouvert, les autres verrouillés, sans brouillons', async () => {
    const overview = await service([], ['w1']).getOverview('parcours', learner);
    expect(overview.blocks.map((b) => [b.number, b.state])).toEqual([
      [0, 'OPEN'],
      [1, 'LOCKED'],
    ]);
    expect(overview.blocks[0]!.weeks.map((w) => [w.number, w.completed])).toEqual([[1, true]]);
  });

  it('un bloc ouvert pour l’apprenant apparaît ouvert', async () => {
    const overview = await service(['b1']).getOverview('parcours', learner);
    expect(overview.blocks[1]!.state).toBe('OPEN');
  });

  it('sans aperçu, un administrateur voit le parcours comme un apprenant', async () => {
    const overview = await service().getOverview('parcours', admin);
    expect(overview.blocks.map((b) => [b.number, b.state])).toEqual([
      [0, 'OPEN'],
      [1, 'LOCKED'],
    ]);
  });

  it('en aperçu, un administrateur voit tout, brouillons compris, et tous les blocs ouverts', async () => {
    const overview = await service().getOverview('parcours', admin, true);
    expect(overview.blocks).toHaveLength(3);
    expect(overview.blocks.every((b) => b.state === 'OPEN')).toBe(true);
    expect(overview.blocks[0]!.weeks).toHaveLength(2);
  });

  it('refuse une formation inconnue', async () => {
    await expect(service().getOverview('inconnue', learner)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('CurriculumService.getWeek', () => {
  it('renvoie une semaine publiée du bloc 0 avec ses voisines visibles', async () => {
    const result = await service().getWeek('parcours', 1, learner);
    expect(result).toMatchObject({
      number: 1,
      previousWeekNumber: null,
      nextWeekNumber: 3,
      hasQuiz: true,
    });
    expect(result.lessons).toEqual([
      expect.objectContaining({ title: 'Cours 1', completed: false }),
    ]);
    expect(result.progress).toEqual({
      lessonsCompleted: 0,
      lessonsTotal: 1,
      labDone: false,
      quizPassed: false,
      bestQuizScore: null,
      completed: false,
    });
  });

  it('inclut l’avancement de l’apprenant', async () => {
    const result = await service([], ['w1']).getWeek('parcours', 1, learner);
    expect(result.progress).toMatchObject({ completed: true, bestQuizScore: 90 });
  });

  it('refuse une semaine d’un bloc verrouillé (403)', async () => {
    await expect(service().getWeek('parcours', 3, learner)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('cache une semaine en brouillon ou d’un bloc en brouillon (404)', async () => {
    await expect(service().getWeek('parcours', 2, learner)).rejects.toBeInstanceOf(NotFoundError);
    await expect(service(['b2']).getWeek('parcours', 15, learner)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('l’aperçu est sans effet pour un apprenant', async () => {
    await expect(service().getWeek('parcours', 2, learner, true)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('en aperçu, un administrateur peut relire un brouillon', async () => {
    await expect(service().getWeek('parcours', 2, admin)).rejects.toBeInstanceOf(NotFoundError);
    const result = await service().getWeek('parcours', 2, admin, true);
    expect(result).toMatchObject({
      number: 2,
      status: 'DRAFT',
      previousWeekNumber: 1,
      nextWeekNumber: 3,
    });
  });
});

describe('CurriculumService.checkWeekAccess', () => {
  it('accepte une semaine publiée d’un bloc ouvert', async () => {
    await expect(service().checkWeekAccess('w1', learner)).resolves.toMatchObject({ number: 1 });
  });

  it('refuse un bloc verrouillé, une semaine en brouillon ou inconnue', async () => {
    await expect(service().checkWeekAccess('w3', learner)).rejects.toBeInstanceOf(ForbiddenError);
    await expect(service().checkWeekAccess('w2', learner)).rejects.toBeInstanceOf(NotFoundError);
    await expect(service().checkWeekAccess('inconnue', learner)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe('CurriculumService : évaluations des blocs', () => {
  it('signale le diagnostic disponible et les examens publiés ou réussis', async () => {
    const overview = await service(['b1'], [], ['b1']).getOverview('parcours', learner);
    expect(overview.diagnostic).toEqual({ available: true, done: true });
    expect(overview.blocks.map((b) => [b.number, b.hasExam, b.examPassed])).toEqual([
      [0, false, false],
      [1, true, true],
    ]);
    expect(overview.blocks[1]!.project).toEqual({
      id: 'p1',
      title: 'Projet du bloc 1',
      status: 'IN_REVIEW',
    });
  });

  it('checkBlockAccess et resolveBlock exigent un bloc publié et ouvert', async () => {
    await expect(service().checkBlockAccess('b0', learner)).resolves.toMatchObject({ number: 0 });
    await expect(service().checkBlockAccess('b1', learner)).rejects.toBeInstanceOf(ForbiddenError);
    await expect(service(['b1']).resolveBlock('parcours', 1, learner)).resolves.toMatchObject({
      id: 'b1',
    });
    await expect(service().resolveBlock('parcours', 2, learner)).rejects.toBeInstanceOf(
      NotFoundError,
    );
    await expect(service().resolveBlock('parcours', 9, learner)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
