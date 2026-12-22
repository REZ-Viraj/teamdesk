'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { ErrorState } from '@/components/shared/ErrorState';
import { useUser } from '@/features/users/use-user';

interface UserDetailsSheetProps {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function UserDetailsSheet({
  userId,
  open,
  onOpenChange,
}: UserDetailsSheetProps) {
  const { data: user, isLoading, isError, refetch } = useUser(userId ?? '');

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle>Member details</SheetTitle>
          <SheetDescription>
            View information about this organization member.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-6 py-5">
          {isLoading && (
            <div className="space-y-5" aria-label="Loading member details">
              <div className="space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-56" />
              </div>

              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          )}

          {isError && (
            <ErrorState
              message="Couldn't load member details. Please try again."
              onRetry={() => void refetch()}
            />
          )}

          {user && !isLoading && !isError && (
            <>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">{user.fullName}</h3>
                <p className="break-all text-sm text-muted-foreground">
                  {user.email}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <RoleBadge role={user.role} />
                  <Badge
                    variant="outline"
                    className={
                      user.isActive
                        ? 'border-green-200 bg-green-50 text-green-700'
                        : 'border-gray-200 bg-gray-100 text-gray-600'
                    }
                  >
                    {user.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4 rounded-lg border p-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Joined
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {formatDate(user.joinedAt)}
                  </p>
                </div>

                <div className="border-t pt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Open tasks
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    {user.openTaskCount}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Tasks assigned to this member that are not completed.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
