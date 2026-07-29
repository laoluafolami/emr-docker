import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppointmentSchedule } from './AppointmentSchedule';
import { appointmentsService } from '../../services/appointmentsService';

// Mock the appointments service
jest.mock('../../services/appointmentsService', () => ({
  appointmentsService: {
    getDoctorAppointments: jest.fn(),
  },
}));

const mockAppointmentsService = appointmentsService as jest.Mocked<typeof appointmentsService>;

const mockAppointments = [
  {
    id: '1',
    patientId: 'patient1',
    doctorId: 'doctor1',
    scheduledAt: new Date().toISOString(), // Today
    duration: 30,
    reason: 'Follow-up consultation',
    notes: 'Regular checkup',
    status: 'SCHEDULED' as const,
    patient: {
      id: 'patient1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    patientId: 'patient2',
    doctorId: 'doctor1',
    scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
    duration: 45,
    reason: 'New patient consultation',
    status: 'CONFIRMED' as const,
    patient: {
      id: 'patient2',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe('AppointmentSchedule', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders loading state initially', () => {
    mockAppointmentsService.getDoctorAppointments.mockImplementation(() => new Promise(() => {}));
    
    render(<AppointmentSchedule />);
    
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.getByText('Appointment Schedule')).toBeInTheDocument();
  });

  test('renders appointments successfully', async () => {
    mockAppointmentsService.getDoctorAppointments.mockResolvedValue(mockAppointments);
    
    render(<AppointmentSchedule />);
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
    
    expect(screen.getByText('Follow-up consultation')).toBeInTheDocument();
    expect(screen.getByText('scheduled')).toBeInTheDocument();
    expect(screen.getByText('📞 +1234567890')).toBeInTheDocument();
  });

  test('shows empty state when no appointments', async () => {
    mockAppointmentsService.getDoctorAppointments.mockResolvedValue([]);
    
    render(<AppointmentSchedule />);
    
    await waitFor(() => {
      expect(screen.getByText('No appointments scheduled for today')).toBeInTheDocument();
    });
    
    expect(screen.getByText('📅')).toBeInTheDocument();
    expect(screen.getByText('Enjoy your free day!')).toBeInTheDocument();
  });

  test('handles error state', async () => {
    mockAppointmentsService.getDoctorAppointments.mockRejectedValue(new Error('Network error'));
    
    render(<AppointmentSchedule />);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to load appointments')).toBeInTheDocument();
    });
    
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  test('toggles between today and week view', async () => {
    mockAppointmentsService.getDoctorAppointments.mockResolvedValue(mockAppointments);
    
    render(<AppointmentSchedule />);
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
    
    // Initially shows today view
    expect(screen.getByText(/Today -/)).toBeInTheDocument();
    
    // Click week button
    const weekButton = screen.getByRole('button', { name: 'Week' });
    await userEvent.click(weekButton);
    
    // Should show week view
    expect(screen.getByText('Next 7 days')).toBeInTheDocument();
    
    // Should show both appointments (today and tomorrow)
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  test('formats time and duration correctly', async () => {
    // Use today's date at 14:30
    const today = new Date();
    today.setHours(14, 30, 0, 0);
    
    const appointment = {
      ...mockAppointments[0],
      scheduledAt: today.toISOString(),
      duration: 90,
    };
    
    mockAppointmentsService.getDoctorAppointments.mockResolvedValue([appointment]);
    
    render(<AppointmentSchedule />);
    
    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });
    
    // Check for time format (14:30 in 24-hour format)
    expect(screen.getByText('14:30')).toBeInTheDocument();
    expect(screen.getByText('1h 30m')).toBeInTheDocument();
  });

  test('shows consultation notes indicator', async () => {
    const appointmentWithConsultation = {
      ...mockAppointments[0],
      consultation: {
        id: 'consultation1',
        status: 'COMPLETED',
        notes: 'Patient is doing well',
      },
    };
    
    mockAppointmentsService.getDoctorAppointments.mockResolvedValue([appointmentWithConsultation]);
    
    render(<AppointmentSchedule />);
    
    await waitFor(() => {
      expect(screen.getByText('✓ Notes')).toBeInTheDocument();
    });
  });

  test('displays correct appointment count', async () => {
    mockAppointmentsService.getDoctorAppointments.mockResolvedValue(mockAppointments);
    
    render(<AppointmentSchedule />);
    
    await waitFor(() => {
      expect(screen.getByText('1 appointment today')).toBeInTheDocument();
    });
    
    // Switch to week view
    const weekButton = screen.getByRole('button', { name: 'Week' });
    await userEvent.click(weekButton);
    
    await waitFor(() => {
      expect(screen.getByText('2 appointments this week')).toBeInTheDocument();
    });
  });
});