'use client';

import { Suspense } from 'react';

import { ProjectsPage } from '@/features/projects/components/ProjectsPage';
import { useCurrentUser } from '@/features/auth/hooks';

function ProjectsContent() {
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading projects...
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Unable to load your account information. Please refresh the page.
      </div>
    );
  }

  return <ProjectsPage isAdmin={user.role === 'ADMIN'} />;
}

export default function ProjectsRoute() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">
          Loading projects...
        </div>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
