import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  test('renders with required props', () => {
    render(
      <EmptyState
        icon="📋"
        title="No Data"
        description="There is no data to display"
      />
    );

    expect(screen.getByText('📋')).toBeInTheDocument();
    expect(screen.getByText('No Data')).toBeInTheDocument();
    expect(screen.getByText('There is no data to display')).toBeInTheDocument();
  });

  test('renders action button when provided', () => {
    const mockAction = jest.fn();
    
    render(
      <EmptyState
        icon="📋"
        title="No Data"
        description="There is no data to display"
        action={{
          label: 'Add Data',
          onClick: mockAction,
        }}
      />
    );

    const button = screen.getByText('Add Data');
    expect(button).toBeInTheDocument();
  });

  test('calls action onClick when button is clicked', async () => {
    const mockAction = jest.fn();
    
    render(
      <EmptyState
        icon="📋"
        title="No Data"
        description="There is no data to display"
        action={{
          label: 'Add Data',
          onClick: mockAction,
        }}
      />
    );

    const button = screen.getByText('Add Data');
    await userEvent.click(button);

    expect(mockAction).toHaveBeenCalledTimes(1);
  });

  test('applies custom className', () => {
    render(
      <EmptyState
        icon="📋"
        title="No Data"
        description="There is no data to display"
        className="custom-class"
      />
    );

    const container = screen.getByText('No Data').closest('div');
    expect(container).toHaveClass('custom-class');
  });

  test('has correct default styling', () => {
    render(
      <EmptyState
        icon="📋"
        title="No Data"
        description="There is no data to display"
      />
    );

    const container = screen.getByText('No Data').closest('div');
    expect(container).toHaveClass('text-center', 'py-8');

    const iconContainer = screen.getByText('📋').closest('div');
    expect(iconContainer).toHaveClass('w-16', 'h-16', 'mx-auto', 'mb-4', 'rounded-full');

    const title = screen.getByText('No Data');
    expect(title).toHaveClass('text-sm', 'text-neutral-600', 'dark:text-neutral-400', 'mb-2');

    const description = screen.getByText('There is no data to display');
    expect(description).toHaveClass('text-xs', 'text-neutral-400');
  });
});