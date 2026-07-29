import apiClient from './apiClient';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'DOCTOR' | 'NURSE' | 'PATIENT' | 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface UsersResponse {
  success: boolean;
  data: {
    users: User[];
    total: number;
  };
}

export interface UserResponse {
  success: boolean;
  data: {
    user: User;
    tempPassword?: string;
  };
}

export interface CreateUserData {
  firstName: string;
  lastName: string;
  email: string;
  role: 'DOCTOR' | 'NURSE' | 'PATIENT' | 'ADMIN';
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  role?: 'DOCTOR' | 'NURSE' | 'PATIENT' | 'ADMIN';
}

export interface UserFilters {
  role?: string;
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

class UsersService {
  /**
   * Get all users (admin only)
   */
  async getUsers(filters?: UserFilters): Promise<{ users: User[]; total: number }> {
    const params = new URLSearchParams();
    
    if (filters?.role) {
      params.append('role', filters.role);
    }
    if (filters?.status) {
      params.append('status', filters.status);
    }
    if (filters?.search) {
      params.append('search', filters.search);
    }
    if (filters?.limit) {
      params.append('limit', filters.limit.toString());
    }
    if (filters?.offset) {
      params.append('offset', filters.offset.toString());
    }

    const response = await apiClient.get<UsersResponse>(
      `/users${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data.data;
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User> {
    const response = await apiClient.get<UserResponse>(`/users/${id}`);
    return response.data.data.user;
  }

  /**
   * Create a new user (admin only)
   */
  async createUser(data: CreateUserData): Promise<{ user: User; tempPassword: string }> {
    const response = await apiClient.post<UserResponse>('/users', data);
    return {
      user: response.data.data.user,
      tempPassword: response.data.data.tempPassword || ''
    };
  }

  /**
   * Update user (admin only)
   */
  async updateUser(id: string, data: UpdateUserData): Promise<User> {
    const response = await apiClient.put<UserResponse>(`/users/${id}`, data);
    return response.data.data.user;
  }

  /**
   * Activate user (admin only)
   */
  async activateUser(id: string): Promise<void> {
    await apiClient.post(`/users/${id}/activate`);
  }

  /**
   * Deactivate user (admin only)
   */
  async deactivateUser(id: string): Promise<void> {
    await apiClient.post(`/users/${id}/deactivate`);
  }

  /**
   * Reset user password (admin only)
   */
  async resetPassword(id: string): Promise<void> {
    await apiClient.post(`/users/${id}/reset-password`);
  }

  /**
   * Get user statistics (admin only)
   */
  async getUserStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    byRole: Record<string, number>;
  }> {
    const response = await apiClient.get<{ success: boolean; data: any }>('/users/stats');
    return response.data.data;
  }
}

export const usersService = new UsersService();
export default usersService;