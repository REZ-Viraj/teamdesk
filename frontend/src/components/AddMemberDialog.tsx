'use client';

import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { ApiError } from '@/lib/api-client';
import { applyApiErrorsToForm } from '@/lib/form-errors';

import {
  addMemberSchema,
  type AddMemberFormValues,
} from '@/features/users/add-member-schema';
import { useCreateMember } from '@/features/users/use-member-mutations';

type AddMemberDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AddMemberDialog({ open, onOpenChange }: AddMemberDialogProps) {
  const createMemberMutation = useCreateMember();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AddMemberFormValues>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      role: 'MEMBER',
    },
  });

  useEffect(() => {
    if (!open && !createMemberMutation.isPending) {
      reset();
    }
  }, [open, reset, createMemberMutation.isPending]);

  const onSubmit = (values: AddMemberFormValues) => {
    createMemberMutation.mutate(
      {
        ...values,
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
      },
      {
        onSuccess: () => {
          reset();
          onOpenChange(false);
        },
        onError: (error) => {
          if (error instanceof ApiError && error.status === 409) {
            setError('email', {
              type: 'server',
              message: error.message,
            });
            return;
          }

          applyApiErrorsToForm(error, setError);
        },
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!createMemberMutation.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add member</DialogTitle>
          <DialogDescription>
            Add someone to your organization. New users can sign in using the
            temporary password you provide.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <FormField label="Full name" error={errors.fullName?.message}>
            <Input
              placeholder="Alex Morgan"
              autoComplete="name"
              disabled={createMemberMutation.isPending}
              {...register('fullName')}
            />
          </FormField>

          <FormField label="Email" error={errors.email?.message}>
            <Input
              type="email"
              placeholder="alex@company.com"
              autoComplete="email"
              disabled={createMemberMutation.isPending}
              {...register('email')}
            />
          </FormField>

          <FormField label="Role" error={errors.role?.message}>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              disabled={createMemberMutation.isPending}
              {...register('role')}
            >
              <option value="MEMBER">Member</option>
              <option value="ADMIN">Admin</option>
            </select>
          </FormField>

          <FormField
            label="Temporary password"
            error={errors.password?.message}
          >
            <Input
              type="password"
              placeholder="Enter a temporary password"
              autoComplete="new-password"
              disabled={createMemberMutation.isPending}
              {...register('password')}
            />
          </FormField>

          <p className="-mt-2 text-xs text-muted-foreground">
            At least 8 characters, including one letter and one number.
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={createMemberMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={createMemberMutation.isPending}>
              {createMemberMutation.isPending && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              {createMemberMutation.isPending
                ? 'Adding member...'
                : 'Add member'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
