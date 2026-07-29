import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './AuthContext';
import { authService } from '../services/authService';

// Mock the auth service
jest.mock('../services/authService', () => ({
  authService: {
    login: jest.fn(),
    logout: jest.fn(),
    getCurrentUser: jest.fn(),
  },
}));

const mockAuthService = authService as jest.Mocked<typeof authService>;

// Test component that uses the auth context
const TestComponent: React.FC = () => {
  const { user, login, logout, loading } = useAuth();

  return (
    <div>
      <div data-testid="loading">{loading ? 'Loading' : 'Not Loading'}</div>
      <div data-testid="user">{user ? `User: ${user.email}` : 'No User'}</div>
      <button onClick={() => login('test@example.com', 'password')}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test('provides initial state', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
    expect(screen.getByTestId('user')).toHaveTextContent('No User');
  });

  test('handles successful login', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      role: 'PATIENT' as const,
      firstName: 'Test',
      lastName: 'User',
    };

    mockAuthService.login.mockResolvedValue({
      user: mockUser,
      token: 'mock-token',
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const loginButton = screen.getByText('Login');
    await userEvent.click(loginButton);

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('User: test@example.com');
    });

    expect(mockAuthService.login).toHaveBeenCalledWith('test@example.com', 'password');
    expect(localStorage.getItem('token')).toBe('mock-token');
  });

  test('handles login error', async () => {
    mockAuthService.login.mockRejectedValue(new Error('Invalid credentials'));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const loginButton = screen.getByText('Login');
    await userEvent.click(loginButton);

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No User');
    });

    expect(localStorage.getItem('token')).toBeNull();
  });

  test('handles logout', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      role: 'PATIENT' as const,
      firstName: 'Test',
      lastName: 'User',
    };

    // Set up initial logged-in state
    localStorage.setItem('token', 'mock-token');
    mockAuthService.getCurrentUser.mockResolvedValue(mockUser);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Wait for initial user load
    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('User: test@example.com');
    });

    const logoutButton = screen.getByText('Logout');
    await userEvent.click(logoutButton);

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No User');
    });

    expect(mockAuthService.logout).toHaveBeenCalled();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('loads user from token on mount', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      role: 'PATIENT' as const,
      firstName: 'Test',
      lastName: 'User',
    };

    localStorage.setItem('token', 'mock-token');
    mockAuthService.getCurrentUser.mockResolvedValue(mockUser);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('User: test@example.com');
    });

    expect(mockAuthService.getCurrentUser).toHaveBeenCalled();
  });

  test('handles invalid token on mount', async () => {
    localStorage.setItem('token', 'invalid-token');
    mockAuthService.getCurrentUser.mockRejectedValue(new Error('Invalid token'));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No User');
    });

    expect(localStorage.getItem('token')).toBeNull();
  });
});