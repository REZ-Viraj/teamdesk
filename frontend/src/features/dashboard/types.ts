import type { TaskPriority, TaskStatus } from '@/lib/domain-types';

export interface DashboardUser {
  id: string;
  fullName: string;
}

export interface DashboardProject {
  id: string;
  name: string;
}

export interface DashboardTask {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  project: DashboardProject;
  assignee: DashboardUser | null;
  createdBy: DashboardUser;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardTotals {
  projects: number;
  tasks: number;
  openTasks: number;
  assignedToMe: number;
}

export interface DashboardTasksByStatus {
  TODO: number;
  IN_PROGRESS: number;
  IN_REVIEW: number;
  DONE: number;
}

export interface DashboardSummary {
  totals: DashboardTotals;
  tasksByStatus: DashboardTasksByStatus;
  recentTasks: DashboardTask[];
}
