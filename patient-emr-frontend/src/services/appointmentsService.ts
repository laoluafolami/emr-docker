import apiClient from './apiClient';

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  doctorProfile?: {
    specialization?: string;
    department?: string;
    licenseNumber?: string;
  };
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: Date;
  patientProfile?: {
    bloodType?: string;
    allergies?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
  };
}

export interface Consultation {
  id: string;
  status: string;
  notes?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  duration: number;
  reason?: string;
  notes?: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  patient?: Patient;
  doctor?: Doctor;
  consultation?: Consultation;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentsResponse {
  success: boolean;
  data: Appointment[];
}

export interface AppointmentResponse {
  success: boolean;
  data: Appointment;
}

export interface CreateAppointmentData {
  doctorId: string;
  scheduledAt: string;
  duration?: number;
  reason?: string;
  notes?: string;
}

export interface UpdateAppointmentData {
  scheduledAt?: string;
  duration?: number;
  status?: string;
  reason?: string;
  notes?: string;
}

export interface AppointmentFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
}

class AppointmentsService {
  /**
   * Get appointments for the authenticated doctor
   */
  async getDoctorAppointments(filters?: AppointmentFilters): Promise<Appointment[]> {
    const params = new URLSearchParams();
    
    if (filters?.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters?.endDate) {
      params.append('endDate', filters.endDate);
    }
    if (filters?.status) {
      params.append('status', filters.status);
    }

    const response = await apiClient.get<AppointmentsResponse>(
      `/appointments/doctor${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data.data;
  }

  /**
   * Get all appointments (filtered by role)
   */
  async getAppointments(filters?: AppointmentFilters): Promise<Appointment[]> {
    const params = new URLSearchParams();
    
    if (filters?.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters?.endDate) {
      params.append('endDate', filters.endDate);
    }
    if (filters?.status) {
      params.append('status', filters.status);
    }

    const response = await apiClient.get<AppointmentsResponse>(
      `/appointments${params.toString() ? `?${params.toString()}` : ''}`
    );
    return response.data.data;
  }

  /**
   * Get appointment by ID
   */
  async getAppointmentById(id: string): Promise<Appointment> {
    const response = await apiClient.get<AppointmentResponse>(`/appointments/${id}`);
    return response.data.data;
  }

  /**
   * Create a new appointment (patients only)
   */
  async createAppointment(data: CreateAppointmentData): Promise<Appointment> {
    const response = await apiClient.post<AppointmentResponse>('/appointments', data);
    return response.data.data;
  }

  /**
   * Update an appointment
   */
  async updateAppointment(id: string, data: UpdateAppointmentData): Promise<Appointment> {
    const response = await apiClient.patch<AppointmentResponse>(`/appointments/${id}`, data);
    return response.data.data;
  }

  /**
   * Cancel an appointment
   */
  async cancelAppointment(id: string): Promise<void> {
    await apiClient.delete(`/appointments/${id}`);
  }

  /**
   * Get available doctors
   */
  async getAvailableDoctors(): Promise<any[]> {
    const response = await apiClient.get('/appointments/doctors/available');
    return response.data.data;
  }
}

export const appointmentsService = new AppointmentsService();
export default appointmentsService;