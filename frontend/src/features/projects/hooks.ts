import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-keys';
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

async function invalidateProjectQueries(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: queryKeys.projects.all,
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.dashboard,
    }),
  ]);
}

export function useProjects(params: ProjectListParams) {
  return useQuery({
    queryKey: queryKeys.projects.list(params),
    queryFn: () => getProjects(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProjectInput) => createProject(input),

    onSuccess: async () => {
      notifySuccess('Project created');
      await invalidateProjectQueries(queryClient);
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
      await invalidateProjectQueries(queryClient);
    },
  });
}

export function useArchiveProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => archiveProject(projectId),

    onSuccess: async () => {
      notifySuccess('Project archived');
      await invalidateProjectQueries(queryClient);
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
      await invalidateProjectQueries(queryClient);
    },

    onError: (error) => {
      notifyError(error);
    },
  });
}
