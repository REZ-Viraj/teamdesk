'use client';

import Link from 'next/link';
import { FolderPlus } from 'lucide-react';

import PageHeader from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

import { useDashboard } from '@/features/dashboard/hooks';
import { StatCards } from '@/features/dashboard/components/StatCards';
import { StatusBars } from '@/features/dashboard/components/StatusBars';
import { RecentTasks } from '@/features/dashboard/components/RecentTasks';

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3 pt-5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-8 w-1/3" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-1/2" />
          </CardHeader>

          <CardContent className="space-y-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-2.5 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-1/2" />
          </CardHeader>

          <CardContent className="space-y-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Welcome to your TeamDesk workspace."
      />

      {isLoading && <DashboardSkeleton />}

      {isError && (
        <ErrorState
          message="Unable to load your dashboard. Please try again."
          onRetry={() => {
            void refetch();
          }}
        />
      )}

      {data &&
        !isError &&
        (data.totals.tasks === 0 && data.recentTasks.length === 0 ? (
          <EmptyState
            icon={<FolderPlus className="size-10" />}
            title="No tasks yet"
            description="Create a project to get started with your team's work."
            action={
              <Link
                href="/projects"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Create a project
              </Link>
            }
          />
        ) : (
          <>
            <StatCards totals={data.totals} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Tasks by status</CardTitle>
                </CardHeader>

                <CardContent>
                  <StatusBars tasksByStatus={data.tasksByStatus} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recently updated tasks</CardTitle>
                </CardHeader>

                <CardContent>
                  <RecentTasks tasks={data.recentTasks} />
                </CardContent>
              </Card>
            </div>
          </>
        ))}
    </div>
  );
}
