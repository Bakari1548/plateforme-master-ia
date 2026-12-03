import type {
  BlockUpdateInput,
  CurrentUser,
  ExerciseInput,
  ImportRequest,
  LessonInput,
  ResourceInput,
  WeekCreateInput,
  WeekUpdateInput,
} from '@mia/shared';
import type { Request, Response } from 'express';
import type { AuditLog } from '../audit/audit.js';
import type { ContentAdminService } from './content-admin.service.js';

const actor = (res: Response) => res.locals.user as CurrentUser;
const param = (req: Request, name: string) => String(req.params[name]);

export class ContentAdminController {
  constructor(
    private readonly content: ContentAdminService,
    private readonly audit: AuditLog,
  ) {}

  updateBlock = async (req: Request, res: Response): Promise<void> => {
    await this.content.updateBlock(actor(res), param(req, 'id'), req.body as BlockUpdateInput);
    res.status(204).end();
  };

  createWeek = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.content.createWeek(actor(res), req.body as WeekCreateInput));
  };

  updateWeek = async (req: Request, res: Response): Promise<void> => {
    await this.content.updateWeek(actor(res), param(req, 'id'), req.body as WeekUpdateInput);
    res.status(204).end();
  };

  deleteWeek = async (req: Request, res: Response): Promise<void> => {
    await this.content.deleteWeek(actor(res), param(req, 'id'));
    res.status(204).end();
  };

  addResource = async (req: Request, res: Response): Promise<void> => {
    res
      .status(201)
      .json(
        await this.content.addResource(actor(res), param(req, 'id'), req.body as ResourceInput),
      );
  };

  updateResource = async (req: Request, res: Response): Promise<void> => {
    res.json(
      await this.content.updateResource(actor(res), param(req, 'id'), req.body as ResourceInput),
    );
  };

  deleteResource = async (req: Request, res: Response): Promise<void> => {
    await this.content.deleteResource(actor(res), param(req, 'id'));
    res.status(204).end();
  };

  addLesson = async (req: Request, res: Response): Promise<void> => {
    res
      .status(201)
      .json(await this.content.addLesson(actor(res), param(req, 'id'), req.body as LessonInput));
  };

  updateLesson = async (req: Request, res: Response): Promise<void> => {
    res.json(
      await this.content.updateLesson(actor(res), param(req, 'id'), req.body as LessonInput),
    );
  };

  deleteLesson = async (req: Request, res: Response): Promise<void> => {
    await this.content.deleteLesson(actor(res), param(req, 'id'));
    res.status(204).end();
  };

  reorderLessons = async (req: Request, res: Response): Promise<void> => {
    const { lessonIds } = req.body as { lessonIds: string[] };
    await this.content.reorderLessons(actor(res), param(req, 'id'), lessonIds);
    res.status(204).end();
  };

  addExercise = async (req: Request, res: Response): Promise<void> => {
    res
      .status(201)
      .json(
        await this.content.addExercise(actor(res), param(req, 'id'), req.body as ExerciseInput),
      );
  };

  updateExercise = async (req: Request, res: Response): Promise<void> => {
    res.json(
      await this.content.updateExercise(actor(res), param(req, 'id'), req.body as ExerciseInput),
    );
  };

  deleteExercise = async (req: Request, res: Response): Promise<void> => {
    await this.content.deleteExercise(actor(res), param(req, 'id'));
    res.status(204).end();
  };

  importContent = async (req: Request, res: Response): Promise<void> => {
    const { bundle, dryRun } = req.body as ImportRequest;
    res.json(await this.content.importContent(actor(res), bundle, dryRun));
  };

  auditLogs = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.audit.latest(100));
  };
}
