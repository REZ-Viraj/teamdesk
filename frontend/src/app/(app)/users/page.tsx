import { UsersPage } from '@/components/UsersPage';
import { Suspense } from 'react';

export default function UsersRoute() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading members...
        </div>
      }
    >
      <UsersPage />
    </Suspense>
  );
}
