'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';

import { queryKeys } from '@/lib/query-keys';
import { notifySuccess } from '@/lib/notify';
import { login, logout, register, getCurrentUser } from './api';
import type { LoginInput, RegisterInput } from './types';

function getSafeRedirectPath(redirect: string | null): string {
  if (
    redirect &&
    redirect.startsWith('/') &&
    !redirect.startsWith('//') &&
    !redirect.includes('\\')
  ) {
    return redirect;
  }

  return '/dashboard';
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  return useMutation({
    mutationFn: (input: LoginInput) => login(input),

    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.auth.me, user);

      const firstName = user.fullName.trim().split(/\s+/)[0];

      notifySuccess(`Welcome back, ${firstName}`);

      router.replace(getSafeRedirectPath(searchParams.get('redirect')));
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (input: RegisterInput) => register(input),

    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.auth.me, user);

      notifySuccess('Account created successfully');

      router.replace('/dashboard');
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: logout,

    onSuccess: () => {
      queryClient.clear();
      notifySuccess('Logged out successfully');
      router.replace('/login');
    },
  });
}
