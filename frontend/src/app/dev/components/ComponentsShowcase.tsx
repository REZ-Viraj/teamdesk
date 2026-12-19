'use client';

import { useState } from 'react';
import { DataTable } from '@/components/shared/DataTable';
import type { DataTableColumn } from '@/components/shared/DataTable';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { TableSkeleton } from '@/components/shared/TableSkeleton';
import { CardSkeleton } from '@/components/shared/CardSkeleton';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { RoleBadge } from '@/components/shared/RoleBadge';
import type {
  TaskStatus,
  TaskPriority,
  Role,
} from '@/lib/domain-types';

interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
}

interface User {
  id: string;
  name: string;
  role: Role;
}

const tasks: Task[] = [
  { id: '1', title: 'Create dashboard', status: 'IN_PROGRESS', priority: 'HIGH' },
  { id: '2', title: 'Fix login page', status: 'TODO', priority: 'URGENT' },
  { id: '3', title: 'Update profile', status: 'DONE', priority: 'LOW' },
];

const users: User[] = [
  { id: '1', name: 'Alice Admin', role: 'ADMIN' },
  { id: '2', name: 'Dev Patel', role: 'MEMBER' },
];
export function ComponentsShowcase() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showError, setShowError] = useState(false);

  const taskColumns: DataTableColumn<Task>[] = [
    {
      id: 'title',
      header: 'Task',
      cell: (task) => task.title,
    },
    {
      id: 'status',
      header: 'Status',
      cell: (task) => <StatusBadge status={task.status} />,
    },
    {
      id: 'priority',
      header: 'Priority',
      cell: (task) => <PriorityBadge priority={task.priority} />,
    },
  ];

  const userColumns: DataTableColumn<User>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (user) => user.name,
    },
    {
      id: 'role',
      header: 'Role',
      cell: (user) => <RoleBadge role={user.role} />,
    },
  ];

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <main className="space-y-8 p-6">
      <h1 className="text-2xl font-bold">
        TeamDesk Components Showcase
      </h1>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Search</h2>
        <SearchInput
          onChange={setSearch}
          placeholder="Search tasks..."
        />
        <p className="text-sm text-muted-foreground">
          Search result count: {filteredTasks.length}
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Tasks Table</h2>
        <DataTable
          columns={taskColumns}
          data={filteredTasks}
          getRowId={(task) => task.id}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Users Table</h2>
        <DataTable
          columns={userColumns}
          data={users}
          getRowId={(user) => user.id}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Pagination</h2>
        <Pagination
          page={page}
          totalPages={3}
          total={25}
          onPageChange={setPage}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Empty State</h2>
        <EmptyState
          title="No projects found"
          description="Create a project to get started."
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Error State</h2>
        {showError ? (
          <ErrorState
            message="Something went wrong."
            onRetry={() => setShowError(false)}
          />
        ) : (
          <button
            className="rounded-md border px-4 py-2"
            onClick={() => setShowError(true)}
          >
            Show error
          </button>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Loading Skeletons</h2>
        <TableSkeleton rows={3} columns={3} />
        <CardSkeleton count={3} />
      </section>
    </main>
  );
}