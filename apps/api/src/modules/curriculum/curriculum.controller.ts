import type { CourseOverview, CurrentUser, WeekDetail } from '@mia/shared';
import type { Request, Response } from 'express';
import { ValidationError } from '../../shared/errors.js';
import type { CurriculumService } from './curriculum.service.js';

/** `?preview=true` : vue complète (brouillons, tous les blocs), prise en compte pour les administrateurs seulement. */
const isPreview = (req: Request) => req.query.preview === 'true';

export class CurriculumController {
  constructor(private readonly curriculum: CurriculumService) {}

  overview = async (req: Request, res: Response<CourseOverview>): Promise<void> => {
    res.json(
      await this.curriculum.getOverview(
        String(req.params.slug),
        res.locals.user as CurrentUser,
        isPreview(req),
      ),
    );
  };

  week = async (req: Request, res: Response<WeekDetail>): Promise<void> => {
    const number = Number(req.params.number);
    if (!Number.isInteger(number) || number < 1) {
      throw new ValidationError('Numéro de semaine invalide.');
    }
    res.json(
      await this.curriculum.getWeek(
        String(req.params.slug),
        number,
        res.locals.user as CurrentUser,
        isPreview(req),
      ),
    );
  };
}
