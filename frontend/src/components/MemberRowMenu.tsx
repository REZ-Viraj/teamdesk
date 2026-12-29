'use client';

import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

import type { User } from '@/features/users/types';
import { useUpdateMember } from '@/features/users/use-member-mutations';
import { notifySuccess } from '@/lib/notify';

type MemberRowMenuProps = {
  user: User;
};

export function MemberRowMenu({ user }: MemberRowMenuProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const updateMutation = useUpdateMember();

  const handleRoleChange = (role: 'ADMIN' | 'MEMBER') => {
    updateMutation.mutate(
      { userId: user.id, input: { role } },
      {
        onSuccess: () => {
          notifySuccess(
            role === 'ADMIN'
              ? 'Member promoted to admin'
              : 'Member changed to member',
          );
        },
      },
    );
  };

  const handleDeactivate = async () => {
    updateMutation.mutate(
      { userId: user.id, input: { isActive: false } },
      {
        onSuccess: () => {
          notifySuccess('Member deactivated');
          setConfirmOpen(false);
        },
      },
    );
  };

  const handleReactivate = () => {
    updateMutation.mutate(
      { userId: user.id, input: { isActive: true } },
      {
        onSuccess: () => notifySuccess('Member reactivated'),
      },
    );
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Manage ${user.fullName}`}
              disabled={updateMutation.isPending}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          }
        />

        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() =>
              handleRoleChange(user.role === 'ADMIN' ? 'MEMBER' : 'ADMIN')
            }
          >
            {user.role === 'ADMIN' ? 'Make member' : 'Make admin'}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {user.isActive ? (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setConfirmOpen(true)}
            >
              Deactivate
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={handleReactivate}>
              Reactivate
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Deactivate member?"
        description="They will no longer be able to log in. Their tasks and comments are kept."
        confirmLabel="Deactivate"
        destructive
        isPending={updateMutation.isPending}
        onConfirm={handleDeactivate}
      />
    </>
  );
}
