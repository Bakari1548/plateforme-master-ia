import type { CurrentUser, QuestionInput, QuizSettingsInput } from '@mia/shared';
import type { Request, Response } from 'express';
import type { QuizAdminService } from './quiz-admin.service.js';

const actor = (res: Response) => res.locals.user as CurrentUser;
const id = (req: Request) => String(req.params.id);

/** Administration du quiz d'une semaine (ADM-02). Chaque réponse renvoie le quiz à jour. */
export class QuizAdminController {
  constructor(private readonly quizzes: QuizAdminService) {}

  get = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.quizzes.getQuiz(id(req)));
  };

  updateSettings = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.quizzes.updateSettings(actor(res), id(req), req.body as QuizSettingsInput));
  };

  addQuestion = async (req: Request, res: Response): Promise<void> => {
    res
      .status(201)
      .json(await this.quizzes.addQuestion(actor(res), id(req), req.body as QuestionInput));
  };

  updateQuestion = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.quizzes.updateQuestion(actor(res), id(req), req.body as QuestionInput));
  };

  removeQuestion = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.quizzes.removeQuestion(actor(res), id(req)));
  };
}
