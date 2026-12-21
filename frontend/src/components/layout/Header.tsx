
'use client';

import { ChevronDown, Menu } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { useCurrentUser, useLogout } from '@/features/auth/use-session';

interface HeaderProps {
  onMenuClick: () => void;
}

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { data: user, isPending } = useCurrentUser();
  const logoutMutation = useLogout();

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-gray-600 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <span className="text-lg font-bold text-gray-900 lg:hidden">
          TeamDesk
        </span>
      </div>

      <div className="flex items-center gap-4">
        {isPending ? (
          <div className="flex items-center gap-2">
            <div className="size-8 animate-pulse rounded-full bg-gray-200" />
            <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
          </div>
        ) : user ? (
          <>
            <span className="hidden text-sm font-medium text-gray-600 sm:block">
              {user.organization.name}
            </span>

            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-md p-1.5 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                <Avatar className="size-8">
                  <AvatarFallback>
                    {getInitials(user.fullName)}
                  </AvatarFallback>
                </Avatar>

                <span className="hidden text-sm font-medium text-gray-700 sm:block">
                  {user.fullName}
                </span>

                <ChevronDown
                  className="size-4 text-gray-500"
                  aria-hidden="true"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled>
                  {user.fullName}
                </DropdownMenuItem>

                <DropdownMenuItem disabled>
                  {user.organization.name}
                </DropdownMenuItem>

                <DropdownMenuItem disabled>
                  <RoleBadge role={user.role} />
                </DropdownMenuItem>

                <DropdownMenuItem
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                >
                  {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : null}
      </div>
    </header>
  );
}
