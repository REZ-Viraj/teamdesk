'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';

import { notifySuccess } from '@/lib/notify';
import { login, register } from './api';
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

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  return useMutation({
    mutationFn: (input: LoginInput) => login(input),

    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(['auth', 'me'], user);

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
      queryClient.setQueryData(['auth', 'me'], user);

      notifySuccess('Account created successfully');

      router.replace('/dashboard');
    },
  });
}
