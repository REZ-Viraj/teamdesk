import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ProjectDetailsContent } from '@/features/projects/components/ProjectDetailsContent';

interface ProjectDetailsPageProps {
  params: Promise<{ projectId: string }>;
}

async function ProjectDetailsPageContent({ params }: ProjectDetailsPageProps) {
  const { projectId } = await params;

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(projectId)) {
    notFound();
  }

  return <ProjectDetailsContent projectId={projectId} />;
}

export default function ProjectDetailsPage(props: ProjectDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-64 rounded bg-muted" />
          <div className="h-48 rounded bg-muted" />
        </div>
      }
    >
      <ProjectDetailsPageContent {...props} />
    </Suspense>
  );
}
