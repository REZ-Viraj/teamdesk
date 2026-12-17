
/**
 * Task and comment permission matrix:
 *
 * Action              ADMIN    MEMBER
 * Edit task           Yes      Creator only
 * Change task status  Yes      Creator or assignee
 * Delete task         Yes      Creator only
 * Delete comment      Yes      Author only
 *
 * Reference:
 * docs/01-requirements.md#4-roles-and-permissions
 * https://github.com/REZ-Viraj/teamdesk/blob/develop/docs/01-requirements.md#4-roles-and-permissions
 */

import type { AuthUser } from '../../common/types/auth-user.type';

type TaskPermissionShape = {
  createdById: string;
  assigneeId: string | null;
};

type CommentPermissionShape = {
  authorId: string;
};

export function canEditTask(
  user: AuthUser,
  task: TaskPermissionShape,
): boolean {
  return user.role === 'ADMIN' || task.createdById === user.id;
}

export function canChangeTaskStatus(
  user: AuthUser,
  task: TaskPermissionShape,
): boolean {
  return (
    user.role === 'ADMIN' ||
    task.createdById === user.id ||
    task.assigneeId === user.id
  );
}

export function canDeleteTask(
  user: AuthUser,
  task: TaskPermissionShape,
): boolean {
  return user.role === 'ADMIN' || task.createdById === user.id;
}

export function canDeleteComment(
  user: AuthUser,
  comment: CommentPermissionShape,
): boolean {
  return user.role === 'ADMIN' || comment.authorId === user.id;
}
