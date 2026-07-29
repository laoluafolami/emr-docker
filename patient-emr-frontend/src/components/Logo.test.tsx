import React from 'react';
import { render, screen } from '@testing-library/react';
import { Logo } from './Logo';

describe('Logo', () => {
  test('renders with default size', () => {
    render(<Logo />);
    
    const logo = screen.getByText('HealthCare');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveClass('text-xl');
  });

  test('renders with small size', () => {
    render(<Logo size="sm" />);
    
    const logo = screen.getByText('HealthCare');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveClass('text-lg');
  });

  test('renders with large size', () => {
    render(<Logo size="lg" />);
    
    const logo = screen.getByText('HealthCare');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveClass('text-2xl');
  });

  test('applies custom className', () => {
    render(<Logo className="custom-class" />);
    
    const logoContainer = screen.getByText('HealthCare').closest('div');
    expect(logoContainer).toHaveClass('custom-class');
  });

  test('renders medical icon', () => {
    render(<Logo />);
    
    const icon = screen.getByText('🏥');
    expect(icon).toBeInTheDocument();
  });

  test('has correct styling classes', () => {
    render(<Logo />);
    
    const logoContainer = screen.getByText('HealthCare').closest('div');
    expect(logoContainer).toHaveClass('flex', 'items-center', 'gap-2');
    
    const logoText = screen.getByText('HealthCare');
    expect(logoText).toHaveClass('font-bold', 'text-primary-600', 'dark:text-primary-400');
  });
});