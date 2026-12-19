import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form';

import { ApiError } from '@/lib/api-client';

export function applyApiErrorsToForm<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
): boolean {
  if (!(error instanceof ApiError) || error.status !== 400) {
    return false;
  }

  if (!error.details?.length) {
    return false;
  }

  let handled = false;

  for (const detail of error.details) {
    const message = detail.messages[0];

    if (!message) {
      continue;
    }

    setError(detail.field as FieldPath<TFieldValues>, {
      type: 'server',
      message,
    });

    handled = true;
  }

  return handled;
}
