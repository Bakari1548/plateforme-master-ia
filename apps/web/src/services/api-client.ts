import type { ApiErrorBody, ErrorCode } from '@mia/shared';

const BASE_URL = '/api/v1';

/** Erreur renvoyée par l'API, avec son code stable et les erreurs par champ s'il y en a. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Messages d'erreur par champ de formulaire (erreurs de validation). */
  get fieldErrors(): Record<string, string> {
    const fields = (this.details as { fields?: Record<string, string> } | undefined)?.fields;
    return fields ?? {};
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Client HTTP unique de l'interface : JSON, cookies de session, erreurs typées. */
export function apiRequest<T>(method: Method, path: string, body?: unknown): Promise<T> {
  return send<T>(method, path, {
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Envoi d'un fichier brut (rapport PDF), son nom dans l'en-tête X-File-Name. */
export function apiUpload<T>(
  method: Method,
  path: string,
  file: File,
  contentType = file.type || 'application/octet-stream',
): Promise<T> {
  return send<T>(method, path, {
    headers: {
      'Content-Type': contentType,
      'X-File-Name': encodeURIComponent(file.name),
    },
    body: file,
  });
}

/** Adresse complète d'une ressource de l'API (lien de téléchargement). */
export const apiUrl = (path: string) => `${BASE_URL}${path}`;

async function send<T>(
  method: Method,
  path: string,
  init: { headers?: Record<string, string>; body?: BodyInit },
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { method, credentials: 'include', ...init });
  } catch {
    throw new ApiError(
      0,
      'INTERNAL_ERROR',
      'Impossible de joindre le serveur. Vérifiez votre connexion.',
    );
  }

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (data as ApiErrorBody | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? 'INTERNAL_ERROR',
      error?.message ?? 'Une erreur inattendue est survenue.',
      error?.details,
    );
  }
  return data as T;
}
