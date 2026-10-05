import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'interactive';
  className?: string;
}

export function Card({ children, variant = 'default', className = '', ...props }: CardProps) {
  const baseClasses = "rounded-xl border transition-all duration-200";
  
  const variantClasses = {
    default: "bg-surface border-border text-text",
    elevated: "bg-surface-elevated border-border shadow-sm text-text",
    interactive: "bg-surface border-border hover:border-indigo-500/50 dark:hover:border-indigo-500/50 hover:shadow-md cursor-pointer text-text",
  };

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-5 pb-3 border-b border-slate-200/80 dark:border-border flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
}

export function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}

