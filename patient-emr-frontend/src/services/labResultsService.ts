import apiClient from './apiClient';

export interface LabResult {
  id: string;
  patientId: string;
  testName: string;
  testType: string;
  result: string;
  referenceRange?: string;
  unit?: string;
  status: 'PENDING' | 'COMPLETED' | 'REVIEWED' | 'ABNORMAL';
  flag: boolean;
  notes?: string;
  orderedBy: string;
  reviewedBy?: string;
  orderedAt: string;
  completedAt?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  orderedByDoctor?: {
    id: string;
    firstName: string;
    lastName: string;
  };
  reviewedByDoctor?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export interface LabResultsResponse {
  success: boolean;
  data: LabResult[];
}

export interface LabResultResponse {
  success: boolean;
  data: LabResult;
}

export interface CreateLabResultData {
  patientId: string;
  testName: string;
  testType: string;
  result: string;
  referenceRange?: string;
  unit?: string;
  status?: string;
  flag?: boolean;
  notes?: string;
}

export interface UpdateLabResultData {
  result?: string;
  status?: string;
  flag?: boolean;
  notes?: string;
  reviewedBy?: string;
}

export interface LabResultFilters {
  patientId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  testType?: string;
}

class LabResultsService {
  /**
   * Get lab results (filtered by role and permissions)
   */
  async getLabResults(filters?: LabResultFilters): Promise<LabResult[]> {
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
    if (filters?.testType) {
      params.append('testType', filters.testType);
    }

    const response = await apiClient.get<LabResultsResponse>(
      `/lab-results${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data.data;
  }

  /**
   * Get lab result by ID
   */
  async getLabResultById(id: string): Promise<LabResult> {
    const response = await apiClient.get<LabResultResponse>(`/lab-results/${id}`);
    return response.data.data;
  }

  /**
   * Create a new lab result (doctors/nurses only)
   */
  async createLabResult(data: CreateLabResultData): Promise<LabResult> {
    const response = await apiClient.post<LabResultResponse>('/lab-results', data);
    return response.data.data;
  }

  /**
   * Update lab result (doctors/nurses only)
   */
  async updateLabResult(id: string, data: UpdateLabResultData): Promise<LabResult> {
    const response = await apiClient.patch<LabResultResponse>(`/lab-results/${id}`, data);
    return response.data.data;
  }

  /**
   * Get pending lab results for review (doctors only)
   */
  async getPendingLabResults(): Promise<LabResult[]> {
    const response = await apiClient.get<LabResultsResponse>('/lab-results/pending');
    return response.data.data;
  }

  /**
   * Mark lab result as reviewed
   */
  async markAsReviewed(id: string, notes?: string): Promise<LabResult> {
    const response = await apiClient.patch<LabResultResponse>(`/lab-results/${id}/review`, { notes });
    return response.data.data;
  }
}

export const labResultsService = new LabResultsService();
export default labResultsService;