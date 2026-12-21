import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { notifyError, notifySuccess } from '@/lib/notify';

import {
  archiveProject,
  createProject,
  getProjects,
  unarchiveProject,
  updateProject,
} from './api';

import type {
  CreateProjectInput,
  ProjectListParams,
  UpdateProjectInput,
} from './types';

export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params: ProjectListParams) =>
    [...projectKeys.lists(), params] as const,
};

export function useProjects(params: ProjectListParams) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => getProjects(params),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProjectInput) => createProject(input),

    onSuccess: async () => {
      notifySuccess('Project created');

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: projectKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: ['dashboard'],
        }),
      ]);
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      input,
    }: {
      projectId: string;
      input: UpdateProjectInput;
    }) => updateProject(projectId, input),

    onSuccess: async () => {
      notifySuccess('Project updated');

      await queryClient.invalidateQueries({
        queryKey: projectKeys.all,
      });
    },
  });
}

export function useArchiveProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => archiveProject(projectId),

    onSuccess: async () => {
      notifySuccess('Project archived');

      await queryClient.invalidateQueries({
        queryKey: projectKeys.all,
      });
    },

    onError: (error) => {
      notifyError(error);
    },
  });
}

export function useUnarchiveProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => unarchiveProject(projectId),

    onSuccess: async () => {
      notifySuccess('Project unarchived');

      await queryClient.invalidateQueries({
        queryKey: projectKeys.all,
      });
    },

    onError: (error) => {
      notifyError(error);
    },
  });
}
