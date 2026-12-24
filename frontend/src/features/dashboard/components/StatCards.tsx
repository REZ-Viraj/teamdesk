import { FolderKanban, ListTodo, CircleDot, UserCheck } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import type { DashboardTotals } from '../types';

interface StatCardsProps {
  totals: DashboardTotals;
}

const statConfig = [
  {
    key: 'projects',
    label: 'Projects',
    icon: FolderKanban,
  },
  {
    key: 'tasks',
    label: 'Tasks',
    icon: ListTodo,
  },
  {
    key: 'openTasks',
    label: 'Open tasks',
    icon: CircleDot,
  },
  {
    key: 'assignedToMe',
    label: 'Assigned to me',
    icon: UserCheck,
  },
] as const;

export function StatCards({ totals }: StatCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statConfig.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card key={stat.key}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>

              <Icon
                className="size-5 text-muted-foreground"
                aria-hidden="true"
              />
            </CardHeader>

            <CardContent>
              <p className="text-2xl font-bold tracking-tight">
                {totals[stat.key]}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
