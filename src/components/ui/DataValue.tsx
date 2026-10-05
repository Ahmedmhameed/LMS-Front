import React from 'react';

interface DataValueProps {
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  status?: 'normal' | 'signal' | 'confirmed' | 'warning' | 'alert';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const DataValue: React.FC<DataValueProps> = ({
  label,
  value,
  unit,
  subtext,
  status = 'normal',
  size = 'md',
  className = '',
}) => {
  const valueColorMap = {
    normal: 'text-[var(--graphite-900)] dark:text-[var(--graphite-100)]',
    signal: 'text-[var(--signal-teal)]',
    confirmed: 'text-[var(--confirmed-green)]',
    warning: 'text-[var(--calibrate-amber)]',
    alert: 'text-[var(--alert-red)]',
  };

  const sizeClasses = {
    sm: 'text-lg font-mono font-semibold tracking-tight',
    md: 'text-2xl font-mono font-bold tracking-tight',
    lg: 'text-3xl font-mono font-bold tracking-tight',
    xl: 'text-4xl font-mono font-bold tracking-tight',
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-sans uppercase tracking-wider text-[var(--graphite-500)] dark:text-[var(--graphite-400)] font-medium">
        {label}
      </span>
      <div className="flex items-baseline gap-1.5">
        <span className={`${sizeClasses[size]} ${valueColorMap[status]}`}>
          {value}
        </span>
        {unit && (
          <span className="text-xs font-mono font-medium text-[var(--graphite-500)] dark:text-[var(--graphite-400)]">
            {unit}
          </span>
        )}
      </div>
      {subtext && (
        <span className="text-[11px] font-mono text-[var(--graphite-500)] dark:text-[var(--graphite-400)]">
          {subtext}
        </span>
      )}
    </div>
  );
};
