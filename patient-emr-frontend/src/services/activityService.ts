import apiClient from './apiClient';

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

export interface ActivityResponse {
  success: boolean;
  data: ActivityLog[];
}

export interface ActivityFilters {
  userId?: string;
  action?: string;
  resource?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  apiResponseTime: number;
  databaseStatus: 'connected' | 'disconnected' | 'slow';
  storageUsed: number;
  storageTotal: number;
  activeSessions: number;
  memoryUsage: number;
  cpuUsage: number;
  lastBackup?: string;
}

export interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalAppointments: number;
  todayAppointments: number;
  totalPatients: number;
  activePatients: number;
  systemUptime: number;
  apiCalls24h: number;
  errorRate24h: number;
  averageResponseTime: number;
}

class ActivityService {
  /**
   * Get activity logs (admin only)
   */
  async getActivityLogs(filters?: ActivityFilters): Promise<ActivityLog[]> {
    const params = new URLSearchParams();
    
    if (filters?.userId) {
      params.append('userId', filters.userId);
    }
    if (filters?.action) {
      params.append('action', filters.action);
    }
    if (filters?.resource) {
      params.append('resource', filters.resource);
    }
    if (filters?.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters?.endDate) {
      params.append('endDate', filters.endDate);
    }
    if (filters?.limit) {
      params.append('limit', filters.limit.toString());
    }
    if (filters?.offset) {
      params.append('offset', filters.offset.toString());
    }

    const response = await apiClient.get<ActivityResponse>(
      `/activity${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data.data;
  }

  /**
   * Get recent activity logs
   */
  async getRecentActivity(limit: number = 20): Promise<ActivityLog[]> {
    const response = await apiClient.get<ActivityResponse>(`/activity/recent?limit=${limit}`);
    return response.data.data;
  }

  /**
   * Get user activity logs
   */
  async getUserActivity(userId: string, limit: number = 50): Promise<ActivityLog[]> {
    const response = await apiClient.get<ActivityResponse>(`/activity/user/${userId}?limit=${limit}`);
    return response.data.data;
  }

  /**
   * Log activity (system use)
   */
  async logActivity(action: string, resource: string, resourceId?: string, details?: string): Promise<void> {
    await apiClient.post('/activity', {
      action,
      resource,
      resourceId,
      details
    });
  }

  /**
   * Get system health status (admin only)
   */
  async getSystemHealth(): Promise<SystemHealth> {
    const response = await apiClient.get<{ success: boolean; data: SystemHealth }>('/system/health');
    return response.data.data;
  }

  /**
   * Get system statistics (admin only)
   */
  async getSystemStats(): Promise<SystemStats> {
    const response = await apiClient.get<{ success: boolean; data: SystemStats }>('/system/stats');
    return response.data.data;
  }

  /**
   * Get failed login attempts (admin only)
   */
  async getFailedLogins(hours: number = 24): Promise<ActivityLog[]> {
    const response = await apiClient.get<ActivityResponse>(`/activity/failed-logins?hours=${hours}`);
    return response.data.data;
  }

  /**
   * Get security events (admin only)
   */
  async getSecurityEvents(limit: number = 100): Promise<ActivityLog[]> {
    const response = await apiClient.get<ActivityResponse>(`/activity/security?limit=${limit}`);
    return response.data.data;
  }

  /**
   * Export activity logs (admin only)
   */
  async exportActivityLogs(filters?: ActivityFilters): Promise<Blob> {
    const params = new URLSearchParams();
    
    if (filters?.userId) {
      params.append('userId', filters.userId);
    }
    if (filters?.action) {
      params.append('action', filters.action);
    }
    if (filters?.resource) {
      params.append('resource', filters.resource);
    }
    if (filters?.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters?.endDate) {
      params.append('endDate', filters.endDate);
    }

    const response = await apiClient.get(
      `/activity/export${params.toString() ? `?${params.toString()}` : ''}`,
      { responseType: 'blob' }
    );
    return response.data;
  }
}

export const activityService = new ActivityService();
export default activityService;