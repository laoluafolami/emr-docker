import React from 'react';
import Button from '../Button';

interface ActionProps {
  label: string;
  onClick: () => void;
}

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: ActionProps | React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  icon, 
  title, 
  description, 
  action,
  className = ""
}) => {
  const renderAction = () => {
    if (!action) return null;
    
    // Check if action has label and onClick properties (ActionProps)
    if (typeof action === 'object' && action !== null && 'label' in action && 'onClick' in action) {
      const actionProps = action as ActionProps;
      return (
        <Button variant="primary" size="sm" onClick={actionProps.onClick}>
          {actionProps.label}
        </Button>
      );
    }
    
    // Otherwise render as ReactNode
    return action;
  };

  return (
    <div className={`flex flex-col items-center justify-center py-12 text-center ${className}`}>
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
        <span className="text-2xl">{icon}</span>
      </div>
      <h3 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 mb-2">{title}</h3>
      <p className="text-xs text-neutral-400 max-w-xs leading-relaxed mb-4">{description}</p>
      {renderAction()}
    </div>
  );
};
