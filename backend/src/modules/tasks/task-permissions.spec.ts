import type { AuthUser } from '../../common/types/auth-user.type';
import {
  canChangeTaskStatus,
  canDeleteComment,
  canDeleteTask,
  canEditTask,
} from './task-permissions';

type Role = AuthUser['role'];
type Relation = 'creator' | 'assignee' | 'other';
type Action =
  'edit task' | 'change task status' | 'delete task' | 'delete comment';

interface PermissionCase {
  role: Role;
  relation: Relation;
  action: Action;
  expected: boolean;
}

const permissionCases: PermissionCase[] = (
  ['ADMIN', 'MEMBER'] as const
).flatMap((role) =>
  (['creator', 'assignee', 'other'] as const).flatMap((relation) =>
    (
      [
        'edit task',
        'change task status',
        'delete task',
        'delete comment',
      ] as const
    ).map((action) => ({
      role,
      relation,
      action,
      expected:
        role === 'ADMIN' ||
        (action === 'edit task' && relation === 'creator') ||
        (action === 'change task status' &&
          (relation === 'creator' || relation === 'assignee')) ||
        (action === 'delete task' && relation === 'creator') ||
        (action === 'delete comment' && relation === 'creator'),
    })),
  ),
);

describe('Task permission policy', () => {
  it.each(permissionCases)(
    '$role $relation is allowed to $action: $expected',
    ({ role, relation, action, expected }) => {
      const user: AuthUser = {
        id:
          relation === 'creator'
            ? 'creator-id'
            : relation === 'assignee'
              ? 'assignee-id'
              : 'other-id',
        email: 'user@example.com',
        fullName: 'Test User',
        organizationId: 'organization-id',
        role,
      };

      const task = {
        createdById: 'creator-id',
        assigneeId: 'assignee-id',
      };

      const comment = {
        authorId: 'creator-id',
      };

      let result: boolean;

      switch (action) {
        case 'edit task':
          result = canEditTask(user, task);
          break;
        case 'change task status':
          result = canChangeTaskStatus(user, task);
          break;
        case 'delete task':
          result = canDeleteTask(user, task);
          break;
        case 'delete comment':
          result = canDeleteComment(user, comment);
          break;
      }

      expect(result).toBe(expected);
    },
  );
});
