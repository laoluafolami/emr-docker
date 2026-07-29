import { vitalsService } from './vitalsService';
import apiClient from './apiClient';

// Mock the apiClient
jest.mock('./apiClient');
const mockedApiClient = apiClient as jest.Mocked<typeof apiClient>;

describe('vitalsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getLatestVitals', () => {
    it('should fetch latest vitals successfully', async () => {
      const mockVitals = {
        id: '1',
        patientId: 'patient-123',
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

      const mockResponse = {
        data: {
          success: true,
          data: mockVitals,
        },
      };

      mockedApiClient.get.mockResolvedValue(mockResponse);

      const result = await vitalsService.getLatestVitals('patient-123');

      expect(mockedApiClient.get).toHaveBeenCalledWith('/vitals/latest/patient-123');
      expect(result).toEqual(mockVitals);
    });

    it('should handle empty vitals response', async () => {
      mockedApiClient.get.mockRejectedValue({ response: { status: 404 } });

      const result = await vitalsService.getLatestVitals('patient-123');

      expect(result).toBeNull();
    });

    it('should handle API errors', async () => {
      const mockError = new Error('Network error');
      mockedApiClient.get.mockRejectedValue(mockError);

      const result = await vitalsService.getLatestVitals('patient-123');

      expect(result).toBeNull();
    });
  });

  describe('getVitals', () => {
    it('should fetch vitals with filters', async () => {
      const mockVitals = [
        {
          id: '1',
          patientId: 'patient-123',
          nurseId: 'nurse-1',
          temperature: 36.5,
          recordedAt: '2024-01-01T10:00:00Z',
          createdAt: '2024-01-01T10:00:00Z',
          updatedAt: '2024-01-01T10:00:00Z',
        },
      ];

      const mockResponse = {
        data: {
          success: true,
          data: mockVitals,
        },
      };

      mockedApiClient.get.mockResolvedValue(mockResponse);

      const result = await vitalsService.getVitals({ patientId: 'patient-123' });

      expect(mockedApiClient.get).toHaveBeenCalledWith('/vitals?patientId=patient-123');
      expect(result).toEqual(mockVitals);
    });
  });

  describe('recordVitals', () => {
    it('should record vitals successfully', async () => {
      const vitalsData = {
        patientId: 'patient-123',
        temperature: 36.5,
        systolicBP: 120,
        diastolicBP: 80,
        heartRate: 72,
      };

      const mockVital = {
        id: '1',
        ...vitalsData,
        nurseId: 'nurse-1',
        recordedAt: '2024-01-01T10:00:00Z',
        createdAt: '2024-01-01T10:00:00Z',
        updatedAt: '2024-01-01T10:00:00Z',
      };

      const mockResponse = {
        data: {
          success: true,
          data: mockVital,
        },
      };

      mockedApiClient.post.mockResolvedValue(mockResponse);

      const result = await vitalsService.recordVitals(vitalsData);

      expect(mockedApiClient.post).toHaveBeenCalledWith('/vitals', vitalsData);
      expect(result).toEqual(mockVital);
    });
  });
});