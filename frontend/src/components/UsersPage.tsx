
'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Plus } from 'lucide-react';

import PageHeader from '@/components/layout/PageHeader';
import { SearchInput } from '@/components/shared/SearchInput';
import { Pagination } from '@/components/shared/Pagination';
import { ErrorState } from '@/components/shared/ErrorState';
import { Button } from '@/components/ui/button';

import { UsersTable } from './UsersTable';
import { UserDetailsSheet } from './UserDetailsSheet';
import { AddMemberDialog } from './AddMemberDialog';

import { useUsers } from '@/features/users/use-users';
import { useCurrentUser } from '@/features/auth/hooks';

const PAGE_SIZE = 10;

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function UsersPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasMounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const search = searchParams.get('q') ?? '';
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get('page') ?? '1', 10) || 1,
  );

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const currentUserQuery = useCurrentUser();
  const currentUser = currentUserQuery.data;
  const isAdmin = currentUser?.role === 'ADMIN';

  const usersQuery = useUsers({
    q: search || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const updateUrl = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });

      const query = params.toString();

      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      const nextSearch = value.trim();

      if (nextSearch !== search) {
        updateUrl({
          q: nextSearch || null,
          page: '1',
        });
      }
    },
    [search, updateUrl],
  );

  const handlePageChange = (nextPage: number) => {
    updateUrl({
      page: nextPage === 1 ? null : String(nextPage),
    });
  };

  const handleSheetOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedUserId(null);
    }
  };

  const users = usersQuery.data?.data ?? [];
  const pagination = usersQuery.data?.meta;

  return (
    <div className="min-w-0 max-w-full space-y-6">
      <PageHeader
        title="Members"
        description="View your organization members and their activity."
        actions={
          hasMounted && isAdmin ? (
            <Button onClick={() => setAddDialogOpen(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Add member
            </Button>
          ) : undefined
        }
      />

      <div className="w-full sm:max-w-sm">
        <SearchInput
          value={search}
          onChange={handleSearchChange}
          placeholder="Search members..."
          label="Search members by name or email"
        />
      </div>

      {usersQuery.isError ? (
        <ErrorState
          message="Unable to load members. Please try again."
          onRetry={() => {
            void usersQuery.refetch();
          }}
        />
      ) : (
        <>
          <UsersTable
            users={users}
            isLoading={usersQuery.isLoading}
            isFetching={usersQuery.isFetching}
            searchQuery={search}
            onSelectUser={setSelectedUserId}
            isAdmin={isAdmin}
            currentUserId={currentUser?.id}
          />

          {pagination && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              isFetching={usersQuery.isFetching}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      <UserDetailsSheet
        userId={selectedUserId}
        open={selectedUserId !== null}
        onOpenChange={handleSheetOpenChange}
      />

      {hasMounted && isAdmin && (
        <AddMemberDialog
          open={addDialogOpen}
          onOpenChange={setAddDialogOpen}
        />
      )}
    </div>
  );
}
