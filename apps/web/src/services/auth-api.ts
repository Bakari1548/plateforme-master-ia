import type {
  CurrentUser,
  ForgotPasswordInput,
  LoginInput,
  MessageResponse,
  RegisterResponse,
  RegisterInput,
  ResetPasswordInput,
} from '@mia/shared';
import { ApiError, apiRequest } from './api-client';

/** Une fonction par route d'authentification (dossier de conception, « Interface React »). */
export const authApi = {
  register: (input: RegisterInput) => apiRequest<RegisterResponse>('POST', '/auth/register', input),
  resendVerification: (input: ForgotPasswordInput) =>
    apiRequest<MessageResponse>('POST', '/auth/resend-verification', input),
  verifyEmail: (token: string) =>
    apiRequest<MessageResponse>('POST', '/auth/verify-email', { token }),
  login: (input: LoginInput) => apiRequest<CurrentUser>('POST', '/auth/login', input),
  logout: () => apiRequest<void>('POST', '/auth/logout'),
  forgotPassword: (input: ForgotPasswordInput) =>
    apiRequest<MessageResponse>('POST', '/auth/forgot-password', input),
  resetPassword: (input: ResetPasswordInput) =>
    apiRequest<MessageResponse>('POST', '/auth/reset-password', input),

  /** Utilisateur connecté, ou null si aucune session valide. */
  async me(): Promise<CurrentUser | null> {
    try {
      return await apiRequest<CurrentUser>('GET', '/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
};
