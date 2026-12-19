import { Badge } from '@/components/ui/badge';
import type { Role } from '@/lib/domain-types';

const roleConfig: Record<
  Role,
  { label: string; className: string }
> = {
  ADMIN: {
    label: 'Admin',
    className: 'border-purple-200 bg-purple-50 text-purple-700',
  },
  MEMBER: {
    label: 'Member',
    className: 'border-gray-200 bg-gray-50 text-gray-700',
  },
};

interface RoleBadgeProps {
  role: Role;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const config = roleConfig[role];

  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}