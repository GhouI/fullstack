import { apiClient } from '../client';
import type { DashboardStats, MessageResponse } from '../types';

/**
 * Stats/Dashboard API resource
 */
class StatsResource {
  /**
   * Get library dashboard statistics
   */
  async get(): Promise<DashboardStats> {
    return apiClient.get<DashboardStats>('/stats');
  }

  /**
   * Refresh materialized view (call after bulk changes)
   */
  async refresh(): Promise<MessageResponse> {
    return apiClient.post<MessageResponse>('/stats/refresh');
  }
}

export const statsResource = new StatsResource();
export { StatsResource };
