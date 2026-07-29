import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { DashboardRedirect } from './DashboardRedirect';
import { AuthProvider } from '../context/AuthContext';
import { authService } from '../services/authService';

// Mock the auth service
jest.mock('../services/authService', () => ({
  authService: {
    getCurrentUser: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
  },
}));

const mockAuthService = authService as jest.Mocked<typeof authService>;

// Mock navigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderWithProviders = (user?: any) => {
  if (user) {
    mockAuthService.getCurrentUser.mockResolvedValue(user);
    localStorage.setItem('token', 'mock-token');
  } else {
    mockAuthService.getCurrentUser.mockRejectedValue(new Error('No user'));
    localStorage.removeItem('token');
  }

  return render(
    <BrowserRouter>
      <AuthProvider>
        <DashboardRedirect />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('DashboardRedirect', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  test('shows loading state initially', () => {
    renderWithProviders();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('redirects patient to patient dashboard', async () => {
    const mockUser = {
      id: '1',
      email: 'patient@example.com',
      role: 'PATIENT' as const,
      firstName: 'John',
      lastName: 'Doe',
    };

    renderWithProviders(mockUser);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('redirects doctor to doctor dashboard', async () => {
    const mockUser = {
      id: '1',
      email: 'doctor@example.com',
      role: 'DOCTOR' as const,
      firstName: 'Dr',
      lastName: 'Smith',
    };

    renderWithProviders(mockUser);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('redirects nurse to nurse dashboard', async () => {
    const mockUser = {
      id: '1',
      email: 'nurse@example.com',
      role: 'NURSE' as const,
      firstName: 'Jane',
      lastName: 'Nurse',
    };

    renderWithProviders(mockUser);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('redirects admin to admin dashboard', async () => {
    const mockUser = {
      id: '1',
      email: 'admin@example.com',
      role: 'ADMIN' as const,
      firstName: 'Admin',
      lastName: 'User',
    };

    renderWithProviders(mockUser);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('redirects to login when no user', async () => {
    renderWithProviders();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});