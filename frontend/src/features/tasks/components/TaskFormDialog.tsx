'use client';

import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { useUsers } from '@/features/users/use-users';
import { ApiError } from '@/lib/api-client';
import { notifyError } from '@/lib/notify';

import {
  taskFormSchema,
  type TaskFormInput,
  type TaskFormValues,
} from '../schemas';
import type { Task } from '../types';

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  task?: Task | null;
  isPending: boolean;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}

const defaultValues: TaskFormValues = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  dueDate: '',
  assigneeId: null,
};

export function TaskFormDialog({
  open,
  onOpenChange,
  mode,
  task,
  isPending,
  onSubmit,
}: TaskFormDialogProps) {
  const isEditing = mode === 'edit';

  const { data: usersData, isLoading: isUsersLoading } = useUsers({
    limit: 50,
    isActive: true,
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<TaskFormInput, unknown, TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      reset({
        title: task?.title ?? '',
        description: task?.description ?? '',
        priority: task?.priority ?? 'MEDIUM',
        dueDate: task?.dueDate?.slice(0, 10) ?? '',
        assigneeId: task?.assignee?.id ?? null,
      });
    }
  }, [open, task, reset]);

  const handleFormSubmit = async (values: TaskFormValues) => {
    const payload: TaskFormValues = {
      title: values.title.trim(),
      description: values.description?.trim() || null,
      priority: values.priority,
      dueDate: values.dueDate || null,
      assigneeId: values.assigneeId || null,
    };

    try {
      await onSubmit(payload);
      reset(defaultValues);
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 400 || error.status === 422) {
          let mappedError = false;

          error.details?.forEach((detail) => {
            const fieldMap: Record<string, keyof TaskFormValues> = {
              title: 'title',
              description: 'description',
              priority: 'priority',
              dueDate: 'dueDate',
              assigneeId: 'assigneeId',
              assignee: 'assigneeId',
            };

            const field = fieldMap[detail.field];

            if (field) {
              setError(field, {
                type: 'server',
                message: detail.messages.join(', '),
              });
              mappedError = true;
            }
          });

          if (mappedError) return;

          if (error.status === 422) {
            setError('assigneeId', {
              type: 'server',
              message: error.message,
            });
            return;
          }
        }

        if (error.status === 409) {
          setError('root.server', {
            type: 'server',
            message: 'This project is archived and cannot be modified.',
          });
          return;
        }

        if (error.status === 403) {
          setError('root.server', {
            type: 'server',
            message: "You don't have permission to perform this action.",
          });
          return;
        }
      }

      notifyError(error);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending && !nextOpen) return;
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
          <DialogTitle>{isEditing ? 'Edit task' : 'Create task'}</DialogTitle>

          <DialogDescription>
            {isEditing
              ? 'Update the task details below.'
              : 'Add a new task to this project.'}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
        >
          <FormField label="Title" error={errors.title?.message}>
            <Input
              placeholder="e.g. Design homepage"
              maxLength={120}
              disabled={isPending}
              {...register('title')}
            />
          </FormField>

          <FormField label="Description" error={errors.description?.message}>
            <textarea
              placeholder="Describe the task..."
              rows={3}
              maxLength={2000}
              disabled={isPending}
              className="flex min-h-20 w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              {...register('description')}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Priority" error={errors.priority?.message}>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isPending}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>

          <FormField label="Assignee" error={errors.assigneeId?.message}>
            <Controller
              name="assigneeId"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value ?? 'UNASSIGNED'}
                  onValueChange={(value) =>
                    field.onChange(value === 'UNASSIGNED' ? null : value)
                  }
                  disabled={isPending || isUsersLoading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        isUsersLoading
                          ? 'Loading members...'
                          : 'Select assignee'
                      }
                    />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="UNASSIGNED">Unassigned</SelectItem>

                    {usersData?.data.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          <FormField label="Due date" error={errors.dueDate?.message}>
            <Input type="date" disabled={isPending} {...register('dueDate')} />
          </FormField>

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
                  : 'Create task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
