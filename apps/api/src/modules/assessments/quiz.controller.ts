import type { CurrentUser, SubmitAttemptInput } from '@mia/shared';
import type { Request, Response } from 'express';
import type { QuizService } from './quiz.service.js';

const viewer = (res: Response) => res.locals.user as CurrentUser;
const param = (req: Request, name: string) => String(req.params[name]);

export class QuizController {
  constructor(private readonly quizzes: QuizService) {}

  weekQuiz = async (req: Request, res: Response): Promise<void> => {
    // null : la semaine n'a pas (encore) de quiz publié.
    res.json(await this.quizzes.getWeekQuiz(viewer(res), param(req, 'id')));
  };

  start = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.quizzes.startAttempt(viewer(res), param(req, 'id')));
  };

  submit = async (req: Request, res: Response): Promise<void> => {
    res.json(
      await this.quizzes.submitAttempt(
        viewer(res),
        param(req, 'id'),
        req.body as SubmitAttemptInput,
      ),
    );
  };

  result = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.quizzes.getResult(viewer(res), param(req, 'id')));
  };

  history = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.quizzes.history(viewer(res)));
  };
}
