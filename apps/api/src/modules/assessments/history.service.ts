import type { CurrentUser, HistoryEntry } from '@mia/shared';

/** Une source d'historique : tentatives corrigées, versions de projet évaluées… */
export interface HistorySource {
  history(userId: string, limit: number): Promise<HistoryEntry[]>;
}

/** Historique de tous les quiz, tests et projets, du plus récent au plus ancien (PRO-02). */
export class HistoryService {
  constructor(
    private readonly sources: HistorySource[],
    private readonly limit = 50,
  ) {}

  async forUser(viewer: CurrentUser): Promise<HistoryEntry[]> {
    const lists = await Promise.all(this.sources.map((s) => s.history(viewer.id, this.limit)));
    return lists
      .flat()
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .slice(0, this.limit);
  }
}
