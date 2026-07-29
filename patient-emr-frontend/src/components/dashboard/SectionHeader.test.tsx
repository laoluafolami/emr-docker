import React from 'react';
import { render, screen } from '@testing-library/react';
import { SectionHeader } from './SectionHeader';

describe('SectionHeader', () => {
  test('renders with title only', () => {
    render(<SectionHeader title="Test Title" />);

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Title')).toHaveClass('text-base', 'font-bold');
  });

  test('renders with title and subtitle', () => {
    render(
      <SectionHeader 
        title="Test Title" 
        subtitle="Test Subtitle" 
      />
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Subtitle')).toBeInTheDocument();
    expect(screen.getByText('Test Subtitle')).toHaveClass('text-xs', 'text-neutral-500');
  });

  test('renders with action element', () => {
    const action = <button>Action Button</button>;
    
    render(
      <SectionHeader 
        title="Test Title" 
        action={action}
      />
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Action Button')).toBeInTheDocument();
  });

  test('renders with title, subtitle, and action', () => {
    const action = <button>Action Button</button>;
    
    render(
      <SectionHeader 
        title="Test Title" 
        subtitle="Test Subtitle"
        action={action}
      />
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Subtitle')).toBeInTheDocument();
    expect(screen.getByText('Action Button')).toBeInTheDocument();
  });

  test('applies custom className', () => {
    render(
      <SectionHeader 
        title="Test Title" 
        className="custom-class"
      />
    );

    const container = screen.getByText('Test Title').closest('div');
    expect(container).toHaveClass('custom-class');
  });

  test('has correct default styling', () => {
    render(<SectionHeader title="Test Title" />);

    const container = screen.getByText('Test Title').closest('div');
    expect(container).toHaveClass('flex', 'items-center', 'justify-between', 'mb-4');

    const title = screen.getByText('Test Title');
    expect(title).toHaveClass('text-base', 'font-bold', 'text-neutral-900', 'dark:text-white');
  });

  test('subtitle has correct styling', () => {
    render(
      <SectionHeader 
        title="Test Title" 
        subtitle="Test Subtitle" 
      />
    );

    const subtitle = screen.getByText('Test Subtitle');
    expect(subtitle).toHaveClass('text-xs', 'text-neutral-500', 'dark:text-neutral-400', 'mt-0.5');
  });
});