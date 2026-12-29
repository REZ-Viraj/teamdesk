import Link from 'next/link';

export function ForbiddenState() {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-12 text-center"
      role="alert"
    >
      <h2 className="text-lg font-semibold">Access denied</h2>

      <p className="text-sm text-muted-foreground">
        You don&apos;t have permission to do that.
      </p>

      <Link
        href="/dashboard"
        className="text-sm font-medium text-primary underline underline-offset-4"
      >
        Back to dashboard
      </Link>
    </div>
  );
}