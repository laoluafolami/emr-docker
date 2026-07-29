import apiClient from './apiClient';

export interface VitalSigns {
  id: string;
  patientId: string;
  nurseId: string;
  temperature?: number;
  systolicBP?: number;
  diastolicBP?: number;
  heartRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  notes?: string;
  recordedAt: string;
  createdAt: string;
  updatedAt: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  nurse?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export interface VitalsResponse {
  success: boolean;
  data: VitalSigns[];
}

export interface VitalResponse {
  success: boolean;
  data: VitalSigns;
}

export interface CreateVitalsData {
  patientId: string;
  temperature?: number;
  systolicBP?: number;
  diastolicBP?: number;
  heartRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  notes?: string;
}

export interface UpdateVitalsData {
  temperature?: number;
  systolicBP?: number;
  diastolicBP?: number;
  heartRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  notes?: string;
}

export interface VitalsFilters {
  patientId?: string;
  nurseId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

class VitalsService {
  /**
   * Get vital signs (filtered by role and permissions)
   */
  async getVitals(filters?: VitalsFilters): Promise<VitalSigns[]> {
    const params = new URLSearchParams();
    
    if (filters?.patientId) {
      params.append('patientId', filters.patientId);
    }
    if (filters?.nurseId) {
      params.append('nurseId', filters.nurseId);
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

    const response = await apiClient.get<VitalsResponse>(
      `/vitals${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data.data;
  }

  /**
   * Get vital signs by ID
   */
  async getVitalsById(id: string): Promise<VitalSigns> {
    const response = await apiClient.get<VitalResponse>(`/vitals/${id}`);
    return response.data.data;
  }

  /**
   * Record new vital signs (nurses only)
   */
  async recordVitals(data: CreateVitalsData): Promise<VitalSigns> {
    const response = await apiClient.post<VitalResponse>('/vitals', data);
    return response.data.data;
  }

  /**
   * Update vital signs (nurses only)
   */
  async updateVitals(id: string, data: UpdateVitalsData): Promise<VitalSigns> {
    const response = await apiClient.patch<VitalResponse>(`/vitals/${id}`, data);
    return response.data.data;
  }

  /**
   * Delete vital signs record (nurses/doctors only)
   */
  async deleteVitals(id: string): Promise<void> {
    await apiClient.delete(`/vitals/${id}`);
  }

  /**
   * Get latest vitals for a patient
   */
  async getLatestVitals(patientId: string): Promise<VitalSigns | null> {
    try {
      const response = await apiClient.get<VitalResponse>(`/vitals/latest/${patientId}`);
      return response.data.data;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get vitals history for a patient
   */
  async getPatientVitalsHistory(patientId: string, limit: number = 10): Promise<VitalSigns[]> {
    const response = await apiClient.get<VitalsResponse>(`/vitals/patient/${patientId}?limit=${limit}`);
    return response.data.data;
  }

  /**
   * Get vitals recorded by a nurse
   */
  async getNurseVitals(nurseId: string, limit: number = 50): Promise<VitalSigns[]> {
    const response = await apiClient.get<VitalsResponse>(`/vitals/nurse/${nurseId}?limit=${limit}`);
    return response.data.data;
  }

  /**
   * Get vitals statistics for dashboard
   */
  async getVitalsStats(): Promise<{
    totalRecorded: number;
    todayRecorded: number;
    flaggedCount: number;
    averagePerDay: number;
  }> {
    const response = await apiClient.get<{ success: boolean; data: any }>('/vitals/stats');
    return response.data.data;
  }
}

export const vitalsService = new VitalsService();
export default vitalsService;