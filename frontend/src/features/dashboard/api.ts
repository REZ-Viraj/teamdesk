import { apiClient } from '@/lib/api-client';
import type { DashboardSummary } from './types';

export function getDashboard(): Promise<DashboardSummary> {
  return apiClient.get<DashboardSummary>('/dashboard');
}
