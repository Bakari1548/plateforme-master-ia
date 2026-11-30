import type { AssessmentSettingsInput, CurrentUser, QuestionInput } from '@mia/shared';
import type { Request, Response } from 'express';
import type { EvaluationAdminService, EvaluationTarget } from './evaluation-admin.service.js';

const actor = (res: Response) => res.locals.user as CurrentUser;
const id = (req: Request) => String(req.params.id);

/** Cible désignée par l'adresse : /weeks/:id/quiz, /diagnostic, /blocks/:id/exam. */
type TargetOf = (req: Request) => EvaluationTarget;
export const weekQuizTarget: TargetOf = (req) => ({ kind: 'WEEK_QUIZ', weekId: id(req) });
export const diagnosticTarget: TargetOf = () => ({ kind: 'DIAGNOSTIC' });
export const blockExamTarget: TargetOf = (req) => ({ kind: 'BLOCK_EXAM', blockId: id(req) });

/** Administration des évaluations (ADM-02). Chaque réponse renvoie l'évaluation à jour. */
export class EvaluationAdminController {
  constructor(private readonly evaluations: EvaluationAdminService) {}

  get = (target: TargetOf) => async (req: Request, res: Response) => {
    res.json(await this.evaluations.get(target(req)));
  };

  updateSettings = (target: TargetOf) => async (req: Request, res: Response) => {
    res.json(
      await this.evaluations.updateSettings(
        actor(res),
        target(req),
        req.body as AssessmentSettingsInput,
      ),
    );
  };

  addQuestion = (target: TargetOf) => async (req: Request, res: Response) => {
    res
      .status(201)
      .json(await this.evaluations.addQuestion(actor(res), target(req), req.body as QuestionInput));
  };

  updateQuestion = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.evaluations.updateQuestion(actor(res), id(req), req.body as QuestionInput));
  };

  removeQuestion = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.evaluations.removeQuestion(actor(res), id(req)));
  };
}
