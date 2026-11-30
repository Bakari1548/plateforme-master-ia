import type { CurrentUser, SaveAnswerInput, SubmitAttemptInput } from '@mia/shared';
import type { Request, Response } from 'express';
import { intParam } from '../../shared/http/params.js';
import type { AttemptService } from './attempt.service.js';
import type { EvaluationInfoService } from './evaluation-info.service.js';
import type { HistoryService } from './history.service.js';

const viewer = (res: Response) => res.locals.user as CurrentUser;
const param = (req: Request, name: string) => String(req.params[name]);

/** Évaluations côté apprenant : quiz, diagnostic, examens, et leurs tentatives. */
export class LearningController {
  constructor(
    private readonly info: EvaluationInfoService,
    private readonly attempts: AttemptService,
    private readonly historyService: HistoryService,
  ) {}

  weekQuiz = async (req: Request, res: Response): Promise<void> => {
    // null : la semaine n'a pas (encore) de quiz publié.
    res.json(await this.info.getWeekQuiz(viewer(res), param(req, 'id')));
  };

  diagnostic = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.info.getDiagnostic(viewer(res), param(req, 'slug')));
  };

  exam = async (req: Request, res: Response): Promise<void> => {
    const number = intParam(req.params.number);
    res.json(await this.info.getBlockExam(viewer(res), param(req, 'slug'), number));
  };

  start = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.attempts.start(viewer(res), param(req, 'id')));
  };

  resume = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.attempts.resume(viewer(res), param(req, 'id')));
  };

  saveAnswer = async (req: Request, res: Response): Promise<void> => {
    const { answer } = req.body as SaveAnswerInput;
    await this.attempts.saveAnswer(viewer(res), param(req, 'id'), param(req, 'questionId'), answer);
    res.status(204).end();
  };

  submit = async (req: Request, res: Response): Promise<void> => {
    res.json(
      await this.attempts.submit(viewer(res), param(req, 'id'), req.body as SubmitAttemptInput),
    );
  };

  result = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.attempts.getResult(viewer(res), param(req, 'id')));
  };

  history = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.historyService.forUser(viewer(res)));
  };
}
