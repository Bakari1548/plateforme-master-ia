import type { ProjectDto } from '@mia/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { projectsApi, reviewerApi } from '../../services/projects-api';

export const projectKey = (id: string) => ['projects', id] as const;

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: projectKey(id ?? ''),
    queryFn: () => projectsApi.get(id!),
    enabled: Boolean(id),
    retry: false,
  });
}

/**
 * Mutation qui renvoie le projet à jour : on remplace le cache, puis on rafraîchit ce qui en
 * dépend (parcours, historique) quand le statut a pu changer.
 */
export function useProjectMutation<V>(
  projectId: string,
  fn: (variables: V) => Promise<ProjectDto>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (project) => {
      queryClient.setQueryData(projectKey(projectId), project);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['curriculum'] }),
        queryClient.invalidateQueries({ queryKey: ['quiz', 'history'] }),
      ]);
    },
  });
}

export function useReviewerQueue() {
  return useQuery({ queryKey: ['reviewer', 'queue'], queryFn: reviewerApi.queue });
}

export function useReviewerSubmission(id: string | undefined) {
  return useQuery({
    queryKey: ['reviewer', 'submission', id],
    queryFn: () => reviewerApi.get(id!),
    enabled: Boolean(id),
    retry: false,
  });
}

/** Taille lisible : 1,2 Mo, 850 ko. */
export function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} ko`;
}
