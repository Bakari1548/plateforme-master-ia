import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../services/auth-api';

export const currentUserKey = ['auth', 'me'] as const;

/** Session courante, partagée par toute l'application via le cache. */
export function useCurrentUser() {
  return useQuery({ queryKey: currentUserKey, queryFn: authApi.me, staleTime: 5 * 60 * 1000 });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => queryClient.setQueryData(currentUserKey, user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.setQueryData(currentUserKey, null);
      void queryClient.invalidateQueries();
    },
  });
}

/** Inscription ; sans confirmation d'e-mail, la session est ouverte tout de suite. */
export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: ({ user }) => {
      if (user) queryClient.setQueryData(currentUserKey, user);
    },
  });
}

export function useResendVerification() {
  return useMutation({ mutationFn: authApi.resendVerification });
}

export function useVerifyEmail() {
  return useMutation({ mutationFn: authApi.verifyEmail });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: authApi.forgotPassword });
}

export function useResetPassword() {
  return useMutation({ mutationFn: authApi.resetPassword });
}
