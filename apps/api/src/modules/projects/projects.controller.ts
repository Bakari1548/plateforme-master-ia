import type {
  CourseSettingsInput,
  CriterionInput,
  CurrentUser,
  ProjectInput,
  ReviewInput,
  SubmissionInput,
} from '@mia/shared';
import type { Request, Response } from 'express';
import type { ProjectAdminService } from './project-admin.service.js';
import type { ProjectService } from './project.service.js';
import type { ReviewService } from './review.service.js';

const viewer = (res: Response) => res.locals.user as CurrentUser;
const id = (req: Request) => String(req.params.id);

/** Projets côté apprenant (PROJ-01 à 03, 05). Chaque réponse renvoie le projet à jour. */
export class ProjectsController {
  constructor(private readonly projects: ProjectService) {}

  get = async (req: Request, res: Response) => {
    res.json(await this.projects.getProject(viewer(res), id(req)));
  };

  createSubmission = async (req: Request, res: Response) => {
    res
      .status(201)
      .json(
        await this.projects.createSubmission(viewer(res), id(req), req.body as SubmissionInput),
      );
  };

  updateSubmission = async (req: Request, res: Response) => {
    res.json(
      await this.projects.updateSubmission(viewer(res), id(req), req.body as SubmissionInput),
    );
  };

  /** Corps brut application/pdf ; nom du fichier dans l'en-tête X-File-Name (encodé). */
  uploadReport = async (req: Request, res: Response) => {
    const raw = req.get('x-file-name') ?? 'rapport.pdf';
    let fileName = 'rapport.pdf';
    try {
      fileName = decodeURIComponent(raw);
    } catch {
      // Nom mal encodé : on garde le nom par défaut.
    }
    const data = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    res.json(await this.projects.uploadReport(viewer(res), id(req), { fileName, data }));
  };

  downloadReport = async (req: Request, res: Response) => {
    const file = await this.projects.getReport(viewer(res), id(req));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(file.size));
    res.setHeader(
      'Content-Disposition',
      `inline; filename="rapport.pdf"; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
    );
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(file.data);
  };

  saveSelfReview = async (req: Request, res: Response) => {
    res.json(await this.projects.saveSelfReview(viewer(res), id(req), req.body as ReviewInput));
  };

  submit = async (req: Request, res: Response) => {
    res.json(await this.projects.submit(viewer(res), id(req)));
  };
}

/** Correction des projets (PROJ-04). */
export class ReviewsController {
  constructor(private readonly reviews: ReviewService) {}

  queue = async (_req: Request, res: Response) => {
    res.json(await this.reviews.queue(viewer(res)));
  };

  get = async (req: Request, res: Response) => {
    res.json(await this.reviews.get(viewer(res), id(req)));
  };

  claim = async (req: Request, res: Response) => {
    res.json(await this.reviews.claim(viewer(res), id(req)));
  };

  review = async (req: Request, res: Response) => {
    res.status(201).json(await this.reviews.review(viewer(res), id(req), req.body as ReviewInput));
  };
}

/** Administration des projets, des grilles et du mode de correction (ADM-03, RG-08). */
export class ProjectAdminController {
  constructor(private readonly admin: ProjectAdminService) {}

  getForBlock = async (req: Request, res: Response) => {
    res.json(await this.admin.getForBlock(id(req)));
  };

  saveForBlock = async (req: Request, res: Response) => {
    res.json(await this.admin.saveForBlock(viewer(res), id(req), req.body as ProjectInput));
  };

  replaceCriteria = async (req: Request, res: Response) => {
    const { criteria } = req.body as { criteria: CriterionInput[] };
    res.json(await this.admin.replaceCriteria(viewer(res), id(req), criteria));
  };

  getSettings = async (_req: Request, res: Response) => {
    res.json({ reviewMode: await this.admin.getReviewMode() });
  };

  updateSettings = async (req: Request, res: Response) => {
    const reviewMode = await this.admin.setReviewMode(viewer(res), req.body as CourseSettingsInput);
    res.json({ reviewMode });
  };
}
