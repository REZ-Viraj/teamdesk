'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notifyError, notifySuccess } from '@/lib/notify';

import {
  createMember,
  updateMember,
  type CreateMemberInput,
  type UpdateMemberInput,
} from './admin-api';

export function useCreateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateMemberInput) => createMember(input),
    onSuccess: async () => {
      notifySuccess('Member added');
      await queryClient.invalidateQueries({
        queryKey: ['users', 'list'],
      });
    },
    onError: notifyError,
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      input,
    }: {
      userId: string;
      input: UpdateMemberInput;
    }) => updateMember(userId, input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['users', 'list'],
      });
      await queryClient.invalidateQueries({
        queryKey: ['users', 'detail'],
      });
    },
    onError: notifyError,
  });
}
