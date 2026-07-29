import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { HealthSummaryWidget } from './HealthSummaryWidget';
import { vitalsService } from '../../services/vitalsService';

// Mock the vitalsService
jest.mock('../../services/vitalsService');
const mockedVitalsService = vitalsService as jest.Mocked<typeof vitalsService>;

describe('HealthSummaryWidget', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should display loading state initially', () => {
    mockedVitalsService.getLatestVitals.mockImplementation(() => new Promise(() => {}));

    render(<HealthSummaryWidget />);

    expect(screen.getByText('Health Summary')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should display vitals data when available', async () => {
    const mockVitals = {
      id: '1',
      patientId: 'patient-1',
      nurseId: 'nurse-1',
      temperature: 36.5,
      systolicBP: 120,
      diastolicBP: 80,
      heartRate: 72,
      respiratoryRate: 16,
      oxygenSaturation: 98,
      recordedAt: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    };

    mockedVitalsService.getLatestVitals.mockResolvedValue(mockVitals);

    render(<HealthSummaryWidget />);

    await waitFor(() => {
      expect(screen.getByText('36.5')).toBeInTheDocument();
      expect(screen.getByText('120/80')).toBeInTheDocument();
      expect(screen.getByText('72')).toBeInTheDocument();
      expect(screen.getByText('16')).toBeInTheDocument();
      expect(screen.getByText('98')).toBeInTheDocument();
    });

    expect(screen.getByText('Temperature')).toBeInTheDocument();
    expect(screen.getByText('Blood Pressure')).toBeInTheDocument();
    expect(screen.getByText('Heart Rate')).toBeInTheDocument();
    expect(screen.getByText('Respiratory Rate')).toBeInTheDocument();
    expect(screen.getByText('O₂ Saturation')).toBeInTheDocument();
  });

  it('should display empty state when no vitals available', async () => {
    mockedVitalsService.getLatestVitals.mockResolvedValue(null);

    render(<HealthSummaryWidget />);

    await waitFor(() => {
      expect(screen.getByText('No vital signs recorded yet')).toBeInTheDocument();
    });

    expect(screen.getByText('Record First Vitals')).toBeInTheDocument();
  });

  it('should display error state when API call fails', async () => {
    mockedVitalsService.getLatestVitals.mockRejectedValue(new Error('Network error'));

    render(<HealthSummaryWidget />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load vitals data')).toBeInTheDocument();
    });

    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('should display partial vitals data correctly', async () => {
    const mockVitals = {
      id: '1',
      patientId: 'patient-1',
      nurseId: 'nurse-1',
      temperature: 36.5,
      heartRate: 72,
      recordedAt: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
      // Missing BP, RR, and O2 sat
    };

    mockedVitalsService.getLatestVitals.mockResolvedValue(mockVitals);

    render(<HealthSummaryWidget />);

    await waitFor(() => {
      expect(screen.getByText('36.5')).toBeInTheDocument();
      expect(screen.getByText('72')).toBeInTheDocument();
      expect(screen.getByText('--/--')).toBeInTheDocument(); // Missing BP
      expect(screen.getAllByText('--')).toHaveLength(1); // Missing RR (O2 sat not shown when missing)
    });
  });

  it('should format last updated time correctly', async () => {
    const mockVitals = {
      id: '1',
      patientId: 'patient-1',
      nurseId: 'nurse-1',
      temperature: 36.5,
      recordedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    };

    mockedVitalsService.getLatestVitals.mockResolvedValue(mockVitals);

    render(<HealthSummaryWidget />);

    await waitFor(() => {
      expect(screen.getByText(/Last updated: 2 hours ago/)).toBeInTheDocument();
    });
  });

  it('should show Update Vitals button when vitals exist', async () => {
    const mockVitals = {
      id: '1',
      patientId: 'patient-1',
      nurseId: 'nurse-1',
      temperature: 36.5,
      recordedAt: '2024-01-01T10:00:00Z',
      createdAt: '2024-01-01T10:00:00Z',
      updatedAt: '2024-01-01T10:00:00Z',
    };

    mockedVitalsService.getLatestVitals.mockResolvedValue(mockVitals);

    render(<HealthSummaryWidget />);

    await waitFor(() => {
      expect(screen.getByText('Update Vitals')).toBeInTheDocument();
    });
  });
});