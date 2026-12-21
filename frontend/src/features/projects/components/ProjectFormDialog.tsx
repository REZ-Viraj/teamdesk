'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ApiError } from '@/lib/api-client';
import { notifyError } from '@/lib/notify';

import { createProjectSchema, type CreateProjectFormValues } from '../schemas';
import type { ProjectDto } from '../types';

interface ProjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectDto | null;
  isPending: boolean;
  onSubmit: (values: CreateProjectFormValues) => Promise<void>;
}

export function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  isPending,
  onSubmit,
}: ProjectFormDialogProps) {
  const isEditing = project !== null;

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const description =
    useWatch({
      control,
      name: 'description',
    }) ?? '';

  useEffect(() => {
    if (open) {
      reset({
        name: project?.name ?? '',
        description: project?.description ?? '',
      });
    }
  }, [open, project, reset]);

  const handleFormSubmit = async (values: CreateProjectFormValues) => {
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description?.trim() || null,
      });

      reset();
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        if (error.message.toLowerCase().includes('project is archived')) {
          setError('root.server', {
            type: 'server',
            message: 'This project is archived and cannot be edited.',
          });
          return;
        }

        if (error.message.toLowerCase().includes('already exists')) {
          setError('name', {
            type: 'server',
            message: error.message,
          });
          return;
        }
      }

      if (error instanceof ApiError && error.status === 403) {
        setError('root.server', {
          type: 'server',
          message: "You don't have permission to do that.",
        });
        return;
      }

      notifyError(error);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending && !nextOpen) {
      return;
    }

    onOpenChange(nextOpen);
  };

  const serverError = errors.root?.server?.message;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!isPending}
        className="w-[calc(100%-2rem)] sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit project' : 'Create project'}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? 'Update the project details below.'
              : 'Add a new project to your organization.'}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-5"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
        >
          <FormField label="Project name" error={errors.name?.message}>
            <Input
              placeholder="e.g. Website Redesign"
              maxLength={80}
              disabled={isPending}
              {...register('name')}
            />
          </FormField>

          <div className="space-y-2">
            <label
              htmlFor="project-description"
              className="text-sm font-medium"
            >
              Description
            </label>

            <textarea
              id="project-description"
              placeholder="Describe the purpose of this project..."
              rows={4}
              maxLength={500}
              disabled={isPending}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'project-description-error' : undefined
              }
              className="flex min-h-24 w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
              {...register('description')}
            />

            <div className="flex items-center justify-between gap-3">
              {errors.description ? (
                <p
                  id="project-description-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {errors.description.message}
                </p>
              ) : (
                <span />
              )}

              <span className="text-xs text-muted-foreground tabular-nums">
                {description.length}/500
              </span>
            </div>
          </div>

          {serverError && (
            <p className="text-sm text-destructive" role="alert">
              {serverError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isPending}>
              {isPending
                ? 'Saving...'
                : isEditing
                  ? 'Save changes'
                  : 'Create project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
