
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-12 text-center"
      role="alert"
    >
      <p className="text-sm text-destructive">{message}</p>

      <Button onClick={onRetry} variant="outline">
        Try again
      </Button>
    </div>
  );
}
