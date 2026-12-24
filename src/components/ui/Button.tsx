import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'signal';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm focus:ring-focus',
  secondary: 'bg-surface-muted text-tone-800 hover:bg-tone-200 dark:bg-tone-800 dark:text-tone-200 dark:hover:bg-tone-700 focus:ring-tone-400',
  danger: 'bg-danger-600 text-white hover:bg-danger-700 focus:ring-danger-500',
  outline: 'border border-tone-300 dark:border-tone-700 text-text-secondary dark:text-tone-200 hover:bg-surface-muted dark:hover:bg-tone-800 focus:ring-tone-400',
  ghost: 'text-text-muted dark:text-text-secondary hover:bg-surface-muted dark:hover:bg-tone-800 focus:ring-tone-400',
  signal: 'bg-brand-500/10 text-action-link border border-brand-500/20 hover:bg-brand-500/20 focus:ring-focus',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-lg font-medium',
  lg: 'px-6 py-2.5 text-base rounded-xl font-medium',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  className = '',
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
};
