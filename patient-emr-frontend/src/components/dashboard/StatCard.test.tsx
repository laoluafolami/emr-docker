import React from 'react';
import { render, screen } from '@testing-library/react';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  test('renders with all props', () => {
    render(
      <StatCard
        title="Total Users"
        value="1,234"
        icon="👥"
        trend={{ value: 12, isPositive: true }}
      />
    );

    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
    expect(screen.getByText('👥')).toBeInTheDocument();
    expect(screen.getByText('+12%')).toBeInTheDocument();
  });

  test('renders without trend', () => {
    render(
      <StatCard
        title="Total Users"
        value="1,234"
        icon="👥"
      />
    );

    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('1,234')).toBeInTheDocument();
    expect(screen.getByText('👥')).toBeInTheDocument();
    expect(screen.queryByText(/\+\d+%/)).not.toBeInTheDocument();
  });

  test('renders positive trend correctly', () => {
    render(
      <StatCard
        title="Revenue"
        value="$50,000"
        icon="💰"
        trend={{ value: 8.5, isPositive: true }}
      />
    );

    const trendElement = screen.getByText('+8.5%');
    expect(trendElement).toBeInTheDocument();
    expect(trendElement).toHaveClass('text-secondary-600');
  });

  test('renders negative trend correctly', () => {
    render(
      <StatCard
        title="Errors"
        value="23"
        icon="⚠️"
        trend={{ value: 5.2, isPositive: false }}
      />
    );

    const trendElement = screen.getByText('-5.2%');
    expect(trendElement).toBeInTheDocument();
    expect(trendElement).toHaveClass('text-red-600');
  });

  test('applies custom className', () => {
    render(
      <StatCard
        title="Test"
        value="100"
        icon="📊"
        className="custom-class"
      />
    );

    const container = screen.getByText('Test').closest('div');
    expect(container).toHaveClass('custom-class');
  });

  test('has correct default styling', () => {
    render(
      <StatCard
        title="Test"
        value="100"
        icon="📊"
      />
    );

    const container = screen.getByText('Test').closest('div');
    expect(container).toHaveClass('bg-white', 'dark:bg-neutral-900', 'rounded-2xl', 'p-5');

    const title = screen.getByText('Test');
    expect(title).toHaveClass('text-xs', 'text-neutral-500', 'dark:text-neutral-400');

    const value = screen.getByText('100');
    expect(value).toHaveClass('text-2xl', 'font-bold', 'text-neutral-900', 'dark:text-white');
  });
});