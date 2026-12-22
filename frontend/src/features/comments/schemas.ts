import { z } from 'zod';

export const commentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, 'Comment cannot be empty')
    .max(1000, 'Comment must be at most 1000 characters'),
});

export type CommentFormInput = z.input<typeof commentSchema>;
export type CommentFormValues = z.output<typeof commentSchema>;
