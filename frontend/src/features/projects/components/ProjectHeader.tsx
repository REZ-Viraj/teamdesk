import PageHeader from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/format';
import type { Project } from '../types';

interface ProjectHeaderProps {
  project: Project;
}

export function ProjectHeader({ project }: ProjectHeaderProps) {
  return (
    <>
      <PageHeader
        title={project.name}
        description={project.description ?? 'Project details and tasks.'}
        backHref="/projects"
      />

      {project.status === 'ARCHIVED' && (
        <div
          role="status"
          className="mb-6 rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-800"
        >
          This project is archived and read-only
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <Badge variant={project.status === 'ACTIVE' ? 'default' : 'secondary'}>
          {project.status === 'ACTIVE' ? 'Active' : 'Archived'}
        </Badge>

        <span>{project.taskCount} tasks</span>

        <span>
          Created by {project.createdBy.fullName} - {formatDate(project.createdAt)}
        </span>
      </div>
    </>
  );
}