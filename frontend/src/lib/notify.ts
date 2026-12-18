import { toast } from 'sonner';

import { ApiError } from '@/lib/api-client';

const FALLBACK_ERROR_MESSAGE = 'Something went wrong. Please try again.';

const FORBIDDEN_ERROR_MESSAGE = "You don't have permission to do that.";

export function notifySuccess(message: string): void {
  toast.success(message);
}

export function notifyError(error: unknown): void {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      toast.error(FORBIDDEN_ERROR_MESSAGE);
      return;
    }

    toast.error(error.message || FALLBACK_ERROR_MESSAGE);
    return;
  }

  toast.error(FALLBACK_ERROR_MESSAGE);
}
