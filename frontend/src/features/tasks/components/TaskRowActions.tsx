'use client';

import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { canDeleteTask, canEditTask } from '../permissions';
import type { CurrentUser } from '@/features/auth/types';
import type { Task } from '../types';

interface TaskRowActionsProps {
  task: Task;
  user: CurrentUser | null;
  isArchived: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskRowActions({
  task,
  user,
  isArchived,
  onEdit,
  onDelete,
}: TaskRowActionsProps) {
  const canEdit = !isArchived && canEditTask(user, task);
  const canDelete = !isArchived && canDeleteTask(user, task);

  if (!canEdit && !canDelete) {
    return null;
  }

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${task.title}`}
            />
          }
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          {canEdit && (
            <DropdownMenuItem onClick={() => onEdit(task)}>
              <Pencil className="size-4" />
              Edit
            </DropdownMenuItem>
          )}

          {canDelete && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(task)}
            >
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
