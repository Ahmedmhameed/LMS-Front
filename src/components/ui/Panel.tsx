import React from 'react';

export interface PanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'signal' | 'flat' | 'bordered' | 'subtle';
  className?: string;
}

export function Panel({ children, variant = 'default', className = '', ...props }: PanelProps) {
  const baseClasses = "rounded-xl border transition-all duration-150";

  const variantClasses = {
    default: "bg-surface border-border text-text shadow-xs",
    signal: "bg-surface border-border border-t-2 border-t-teal-500 dark:border-t-teal-400 border-s-2 border-s-teal-500/40 dark:border-s-teal-400/40 text-text shadow-xs",
    flat: "bg-slate-50 dark:bg-surface-elevated border-slate-200/60 dark:border-border/60 text-text",
    bordered: "bg-surface border border-border text-text shadow-xs",
    subtle: "bg-slate-50/50 dark:bg-surface-elevated/50 border border-dashed border-border text-text",
  };

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function PanelHeader({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-4 border-b border-border flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
}

export function PanelContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}

