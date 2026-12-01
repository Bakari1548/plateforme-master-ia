import type {
  AccountDeletionInput,
  AdminStatsDto,
  PasswordChangeInput,
  ProfileDto,
  ProfileInput,
  UserAccessInput,
} from '@mia/shared';
import { apiRequest, apiUrl } from './api-client';

export const accountApi = {
  profile: () => apiRequest<ProfileDto>('GET', '/me/profile'),
  updateProfile: (input: ProfileInput) => apiRequest<ProfileDto>('PATCH', '/me/profile', input),
  changePassword: (input: PasswordChangeInput) => apiRequest<void>('POST', '/me/password', input),
  /** Lien de téléchargement direct : le cookie de session suffit. */
  exportUrl: () => apiUrl('/me/export'),
  delete: (input: AccountDeletionInput) => apiRequest<void>('POST', '/me/delete', input),
};

export const userAdminApi = {
  stats: () => apiRequest<AdminStatsDto>('GET', '/admin/stats'),
  updateAccess: (userId: string, input: UserAccessInput) =>
    apiRequest<void>('PATCH', `/admin/users/${userId}`, input),
};
