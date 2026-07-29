import apiClient from './apiClient';

export interface DashboardStats {
  appointments: {
    total: number;
    upcoming: number;
    today: number;
    completed: number;
  };
  patients?: {
    total: number;
    active: number;
    new: number;
  };
  labResults: {
    total: number;
    pending: number;
    flagged: number;
    reviewed: number;
  };
  prescriptions: {
    total: number;
    active: number;
    expiringSoon: number;
    refillsNeeded: number;
  };
  messages: {
    total: number;
    unread: number;
  };
}

export interface RecentActivity {
  id: string;
  type: 'appointment' | 'lab_result' | 'prescription' | 'message';
  title: string;
  description: string;
  timestamp: string;
  status?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

export interface DashboardData {
  stats: DashboardStats;
  recentActivity: RecentActivity[];
  upcomingAppointments: any[];
  recentLabResults: any[];
  activePrescriptions: any[];
  unreadMessages: any[];
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

class DashboardService {
  /**
   * Get dashboard data for the authenticated user
   * This endpoint returns role-specific dashboard information
   */
  async getDashboardData(): Promise<DashboardData> {
    const response = await apiClient.get<DashboardResponse>('/dashboard');
    return response.data.data;
  }

  /**
   * Get dashboard stats only
   */
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await apiClient.get<{ success: boolean; data: DashboardStats }>('/dashboard/stats');
    return response.data.data;
  }

  /**
   * Get recent activity
   */
  async getRecentActivity(limit: number = 10): Promise<RecentActivity[]> {
    const response = await apiClient.get<{ success: boolean; data: RecentActivity[] }>(`/dashboard/activity?limit=${limit}`);
    return response.data.data;
  }

  /**
   * Get quick overview for welcome banner
   */
  async getQuickOverview(): Promise<{
    appointmentsToday: number;
    activePrescriptions: number;
    unreadMessages: number;
    pendingLabs?: number;
    activePatients?: number;
  }> {
    const response = await apiClient.get<{ success: boolean; data: any }>('/dashboard/overview');
    return response.data.data;
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;