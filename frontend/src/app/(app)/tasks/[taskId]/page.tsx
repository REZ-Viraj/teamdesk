import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { TaskDetails } from '@/features/tasks/components/TaskDetails';

interface TaskDetailsPageProps {
  params: Promise<{ taskId: string }>;
}

async function TaskDetailsPageContent({ params }: TaskDetailsPageProps) {
  const { taskId } = await params;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(taskId)) {
    notFound();
  }

  return <TaskDetails taskId={taskId} />;
}

export default function TaskDetailsPage(props: TaskDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-64 rounded bg-muted" />
          <div className="h-48 rounded bg-muted" />
        </div>
      }
    >
      <TaskDetailsPageContent {...props} />
    </Suspense>
  );
}