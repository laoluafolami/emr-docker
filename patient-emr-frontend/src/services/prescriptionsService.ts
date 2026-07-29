import apiClient from './apiClient';

export interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
  refillsRemaining: number;
  totalRefills: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  prescribedAt: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  doctor?: {
    id: string;
    firstName: string;
    lastName: string;
    doctorProfile?: {
      specialization?: string;
    };
  };
}

export interface PrescriptionsResponse {
  success: boolean;
  data: Prescription[];
}

export interface PrescriptionResponse {
  success: boolean;
  data: Prescription;
}

export interface CreatePrescriptionData {
  patientId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
  totalRefills: number;
  expiresAt?: string;
}

export interface UpdatePrescriptionData {
  dosage?: string;
  frequency?: string;
  instructions?: string;
  refillsRemaining?: number;
  status?: string;
}

export interface PrescriptionFilters {
  patientId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

class PrescriptionsService {
  /**
   * Get prescriptions (filtered by role and permissions)
   */
  async getPrescriptions(filters?: PrescriptionFilters): Promise<Prescription[]> {
    const params = new URLSearchParams();
    
    if (filters?.patientId) {
      params.append('patientId', filters.patientId);
    }
    if (filters?.status) {
      params.append('status', filters.status);
    }
    if (filters?.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters?.endDate) {
      params.append('endDate', filters.endDate);
    }

    const response = await apiClient.get<PrescriptionsResponse>(
      `/prescriptions${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data.data;
  }

  /**
   * Get prescription by ID
   */
  async getPrescriptionById(id: string): Promise<Prescription> {
    const response = await apiClient.get<PrescriptionResponse>(`/prescriptions/${id}`);
    return response.data.data;
  }

  /**
   * Create a new prescription (doctors only)
   */
  async createPrescription(data: CreatePrescriptionData): Promise<Prescription> {
    const response = await apiClient.post<PrescriptionResponse>('/prescriptions', data);
    return response.data.data;
  }

  /**
   * Update prescription (doctors only)
   */
  async updatePrescription(id: string, data: UpdatePrescriptionData): Promise<Prescription> {
    const response = await apiClient.patch<PrescriptionResponse>(`/prescriptions/${id}`, data);
    return response.data.data;
  }

  /**
   * Cancel prescription
   */
  async cancelPrescription(id: string): Promise<void> {
    await apiClient.patch(`/prescriptions/${id}/cancel`);
  }

  /**
   * Request refill (patients only)
   */
  async requestRefill(id: string): Promise<Prescription> {
    const response = await apiClient.post<PrescriptionResponse>(`/prescriptions/${id}/refill`);
    return response.data.data;
  }

  /**
   * Get active prescriptions for patient
   */
  async getActivePrescriptions(): Promise<Prescription[]> {
    const response = await apiClient.get<PrescriptionsResponse>('/prescriptions/active');
    return response.data.data;
  }

  /**
   * Get prescriptions expiring soon
   */
  async getExpiringSoon(days: number = 30): Promise<Prescription[]> {
    const response = await apiClient.get<PrescriptionsResponse>(`/prescriptions/expiring?days=${days}`);
    return response.data.data;
  }
}

export const prescriptionsService = new PrescriptionsService();
export default prescriptionsService;