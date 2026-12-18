
'use client';

import { Menu, ChevronDown } from 'lucide-react';
import { PLACEHOLDER_USER } from './placeholder-user';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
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
        <span className="hidden text-sm font-medium text-gray-600 sm:block">
          {PLACEHOLDER_USER.organizationName}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-md p-1.5 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
            <Avatar className="size-8">
              <AvatarFallback>
                {PLACEHOLDER_USER.initials}
              </AvatarFallback>
            </Avatar>

            <span className="hidden text-sm font-medium text-gray-700 sm:block">
              {PLACEHOLDER_USER.name}
            </span>

            <ChevronDown className="size-4 text-gray-500" aria-hidden="true" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled>
              {PLACEHOLDER_USER.name}
            </DropdownMenuItem>
            <DropdownMenuItem disabled>
              {PLACEHOLDER_USER.organizationName}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
