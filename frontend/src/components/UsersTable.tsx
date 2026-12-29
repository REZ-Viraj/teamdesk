'use client';

import { Badge } from '@/components/ui/badge';
import { DataTable, type DataTableColumn } from '@/components/shared/DataTable';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { EmptyState } from '@/components/shared/EmptyState';

import { MemberRowMenu } from './MemberRowMenu';
import type { User } from '@/features/users/types';

interface UsersTableProps {
  users: User[];
  isLoading: boolean;
  isFetching: boolean;
  searchQuery: string;
  onSelectUser: (userId: string) => void;
  isAdmin: boolean;
  currentUserId?: string;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function UsersTable({
  users,
  isLoading,
  isFetching,
  searchQuery,
  onSelectUser,
  isAdmin,
  currentUserId,
}: UsersTableProps) {
  const columns: DataTableColumn<User>[] = [
    {
      id: 'name',
      header: 'Name',
      className: 'min-w-[180px]',
      cell: (user) => (
        <button
          type="button"
          onClick={() => onSelectUser(user.id)}
          className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {user.fullName}
        </button>
      ),
    },
    {
      id: 'email',
      header: 'Email',
      className: 'min-w-[220px]',
      cell: (user) => (
        <span className="text-sm text-muted-foreground">{user.email}</span>
      ),
    },
    {
      id: 'role',
      header: 'Role',
      className: 'min-w-[110px]',
      cell: (user) => <RoleBadge role={user.role} />,
    },
    {
      id: 'status',
      header: 'Status',
      className: 'min-w-[110px]',
      cell: (user) => (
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
      ),
    },
    {
      id: 'joined',
      header: 'Joined',
      className: 'min-w-[130px]',
      cell: (user) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(user.joinedAt)}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            id: 'actions',
            header: 'Actions',
            className: 'w-[70px]',
            cell: (user: User) =>
              user.id !== currentUserId ? <MemberRowMenu user={user} /> : null,
          } satisfies DataTableColumn<User>,
        ]
      : []),
  ];

  return (
    <DataTable
      columns={columns}
      data={users}
      getRowId={(user) => user.id}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={
        <EmptyState
          title="No members found"
          description={
            searchQuery
              ? 'Try adjusting your search to find members.'
              : 'There are no members to display.'
          }
        />
      }
    />
  );
}
