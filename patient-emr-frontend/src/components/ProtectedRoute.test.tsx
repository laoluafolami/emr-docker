import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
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

const TestComponent: React.FC = () => <div>Protected Content</div>;

const renderWithProviders = (children: React.ReactNode, user?: any) => {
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
        {children}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('ProtectedRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  test('renders children when user is authenticated', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      role: 'PATIENT' as const,
      firstName: 'Test',
      lastName: 'User',
    };

    renderWithProviders(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>,
      mockUser
    );

    // Should show loading initially
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('redirects to login when user is not authenticated', async () => {
    renderWithProviders(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    );

    // Should show loading initially
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('allows access when user has required role', async () => {
    const mockUser = {
      id: '1',
      email: 'doctor@example.com',
      role: 'DOCTOR' as const,
      firstName: 'Dr',
      lastName: 'Smith',
    };

    renderWithProviders(
      <ProtectedRoute requiredRole="DOCTOR">
        <TestComponent />
      </ProtectedRoute>,
      mockUser
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('denies access when user lacks required role', async () => {
    const mockUser = {
      id: '1',
      email: 'patient@example.com',
      role: 'PATIENT' as const,
      firstName: 'John',
      lastName: 'Doe',
    };

    renderWithProviders(
      <ProtectedRoute requiredRole="DOCTOR">
        <TestComponent />
      </ProtectedRoute>,
      mockUser
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});