import type { ContentStatus, ExerciseDto, ResourceDto } from '@mia/shared';

export interface CourseRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
}

export interface WeekRecord {
  id: string;
  number: number;
  title: string;
  estimatedHours: number | null;
  status: ContentStatus;
}

export interface BlockRecord {
  id: string;
  number: number;
  title: string;
  objective: string;
  hasProject: boolean;
  status: ContentStatus;
  weeks: WeekRecord[];
}

export interface WeekDetailRecord extends WeekRecord {
  objective: string;
  lessonMarkdown: string;
  labMarkdown: string;
  version: number;
  updatedAt: Date;
  block: { id: string; number: number; title: string; status: ContentStatus };
  resources: ResourceDto[];
  exercises: ExerciseDto[];
}
