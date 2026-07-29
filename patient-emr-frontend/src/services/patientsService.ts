import apiClient from './apiClient';

export interface PatientProfile {
  patientId: string;
  bloodType?: string;
  allergies?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  status: string;
  patientProfile?: PatientProfile;
  createdAt: string;
  updatedAt: string;
}

export interface PatientsResponse {
  success: boolean;
  data: Patient[];
}

export interface PatientResponse {
  success: boolean;
  data: Patient;
}

class PatientsService {
  /**
   * Get all patients (for doctors/nurses/admin)
   */
  async getPatients(): Promise<Patient[]> {
    const response = await apiClient.get<PatientsResponse>('/patients');
    return response.data.data;
  }

  /**
   * Get patient by ID
   */
  async getPatientById(id: string): Promise<Patient> {
    const response = await apiClient.get<PatientResponse>(`/patients/${id}`);
    return response.data.data;
  }

  /**
   * Search patients by name or other criteria
   */
  async searchPatients(query: string): Promise<Patient[]> {
    const response = await apiClient.get<PatientsResponse>(`/patients?search=${encodeURIComponent(query)}`);
    return response.data.data;
  }
}

export const patientsService = new PatientsService();
export default patientsService;