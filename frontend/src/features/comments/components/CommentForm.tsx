'use client';

import { useWatch, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';
import { notifyError, notifySuccess } from '@/lib/notify';

import {
  commentSchema,
  type CommentFormInput,
  type CommentFormValues,
} from '../schemas';

interface CommentFormProps {
  isPending: boolean;
  onSubmit: (body: string) => Promise<void>;
}

export function CommentForm({ isPending, onSubmit }: CommentFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    control,
    formState: { errors },
  } = useForm<CommentFormInput, unknown, CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: '' },
  });

  const body = useWatch({ control, name: 'body' }) ?? '';
  const trimmedBody = body.trim();

  const handleFormSubmit = async (values: CommentFormValues) => {
    const submittedBody = values.body;

    reset({ body: '' });

    try {
      await onSubmit(submittedBody);
      notifySuccess('Comment added successfully.');
    } catch (error) {
      setValue('body', submittedBody, {
        shouldValidate: true,
        shouldDirty: true,
      });

      if (error instanceof ApiError) {
        setError('root.server', {
          type: 'server',
          message: error.message,
        });
      }

      notifyError(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-2"
      noValidate
    >
      <textarea
        {...register('body')}
        rows={3}
        maxLength={1000}
        disabled={isPending}
        placeholder="Write a comment..."
        aria-label="Write a comment"
        className="w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs text-muted-foreground">{body.length}/1000</p>

          {errors.body?.message && (
            <p className="text-sm text-destructive" role="alert">
              {errors.body.message}
            </p>
          )}

          {errors.root?.server?.message && (
            <p className="text-sm text-destructive" role="alert">
              {errors.root.server.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isPending || !trimmedBody || trimmedBody.length > 1000}
        >
          {isPending ? 'Posting...' : 'Add comment'}
        </Button>
      </div>
    </form>
  );
}
