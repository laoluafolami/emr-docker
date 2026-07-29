import React from 'react';
import { render, screen } from '@testing-library/react';

// Simple component for testing
const TestComponent: React.FC<{ message: string }> = ({ message }) => {
  return <div data-testid="test-message">{message}</div>;
};

describe('Testing Infrastructure', () => {
  test('should verify Jest and React Testing Library are working', () => {
    render(<TestComponent message="Hello, World!" />);
    expect(screen.getByTestId('test-message')).toHaveTextContent('Hello, World!');
  });

  test('should verify basic Jest functionality', () => {
    expect(1 + 1).toBe(2);
    expect('hello').toMatch(/hello/);
  });
});