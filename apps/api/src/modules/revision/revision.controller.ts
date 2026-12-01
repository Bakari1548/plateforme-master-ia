import {
  CONTENT_REPORT_STATUSES,
  type ContentReportInput,
  type ContentReportResolution,
  type ContentReportStatus,
  type CurrentUser,
  type NoteInput,
} from '@mia/shared';
import type { Request, Response } from 'express';
import { ValidationError } from '../../shared/errors.js';
import type { ContentReportService } from './content-report.service.js';
import type { NoteService } from './note.service.js';

const viewer = (res: Response) => res.locals.user as CurrentUser;

export class NotesController {
  constructor(private readonly notes: NoteService) {}

  get = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.notes.get(viewer(res), String(req.params.id)));
  };

  save = async (req: Request, res: Response): Promise<void> => {
    const { contentMarkdown } = req.body as NoteInput;
    res.json(await this.notes.save(viewer(res), String(req.params.id), contentMarkdown));
  };

  forBlock = async (req: Request, res: Response): Promise<void> => {
    const number = Number(req.params.number);
    if (!Number.isInteger(number) || number < 0)
      throw new ValidationError('Numéro de bloc invalide.');
    res.json(await this.notes.forBlock(viewer(res), String(req.params.slug), number));
  };
}

export class ContentReportsController {
  constructor(private readonly reports: ContentReportService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.reports.create(viewer(res), req.body as ContentReportInput));
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const status = typeof req.query.status === 'string' ? req.query.status : null;
    if (status && !CONTENT_REPORT_STATUSES.includes(status as ContentReportStatus)) {
      throw new ValidationError('Statut de signalement inconnu.');
    }
    res.json(await this.reports.list(status as ContentReportStatus | null));
  };

  resolve = async (req: Request, res: Response): Promise<void> => {
    res.json(
      await this.reports.resolve(
        viewer(res),
        String(req.params.id),
        req.body as ContentReportResolution,
      ),
    );
  };
}
