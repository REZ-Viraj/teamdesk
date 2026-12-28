import Link from 'next/link';

import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { ForbiddenState } from '@/components/shared/ForbiddenState';
import { ApiError } from '@/lib/api-client';

interface QueryErrorViewProps {
  error: unknown;
  notFoundTitle: string;
  errorMessage: string;
  onRetry: () => void;
}

export function QueryErrorView({
  error,
  notFoundTitle,
  errorMessage,
  onRetry,
}: QueryErrorViewProps) {

  if (error instanceof ApiError && error.status === 403) {
    return <ForbiddenState />;
  }

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div className="space-y-4">
        <EmptyState
          title={notFoundTitle}
          description="The requested resource could not be found."
        />
        <div className="text-center">
          <Link
            href="/dashboard"
            className="text-sm text-primary hover:underline"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <ErrorState message={errorMessage} onRetry={onRetry} />;
}
