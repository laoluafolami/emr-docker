import React from 'react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ 
  title, 
  subtitle, 
  action,
  className = ""
}) => (
  <div className={`flex items-center justify-between mb-4 ${className}`}>
    <div>
      <h2 className="text-base font-bold text-neutral-900 dark:text-white">{title}</h2>
      {subtitle && <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);
