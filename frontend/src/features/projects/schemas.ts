import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(80, 'Project name must be at most 80 characters'),

  description: z
    .string()
    .trim()
    .max(500, 'Description must be at most 500 characters')
    .nullable(),
});

export const updateProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Project name must be at least 2 characters')
      .max(80, 'Project name must be at most 80 characters')
      .optional(),

    description: z
      .string()
      .trim()
      .max(500, 'Description must be at most 500 characters')
      .nullable()
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: 'At least one field must be provided',
  });

export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;

export type UpdateProjectFormValues = z.infer<typeof updateProjectSchema>;
