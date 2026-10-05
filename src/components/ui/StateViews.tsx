import React from 'react';
import { Loader2, AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Panel } from './Panel';
import { Button } from './Button';

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({ message = 'Loading telemetry data...', className = 'py-12' }: LoadingStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <Loader2 className="w-7 h-7 animate-spin text-indigo-600 dark:text-indigo-400" />
      <span className="text-xs font-mono text-muted">{message}</span>
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Failed to load content',
  message = 'An error occurred while fetching system data.',
  onRetry,
  className = 'p-6',
}: ErrorStateProps) {
  return (
    <Panel variant="bordered" className={`border-red-500/20 text-red-700 dark:text-red-300 font-sans space-y-3 ${className}`}>
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-text">{title}</h4>
          <p className="text-xs font-mono text-muted">{message}</p>
        </div>
      </div>
      {onRetry && (
        <div className="pt-2 border-t border-border">
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="w-3.5 h-3.5 me-1" />
            Try Again
          </Button>
        </div>
      )}
    </Panel>
  );
}

interface EmptyStateProps {
  title?: string;
  message?: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title = 'No records found',
  message,
  description,
  icon: Icon = Inbox,
  action,
  className = 'p-8 text-center',
}: EmptyStateProps) {
  const displayMessage = message || description || 'There is no data available to display at this time.';

  const renderIcon = () => {
    if (!Icon) return null;
    if (typeof Icon === 'function' || (typeof Icon === 'object' && Icon !== null && 'render' in (Icon as object))) {
      const IconComponent = Icon as React.ComponentType<{ className?: string }>;
      return <IconComponent className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto mb-2" />;
    }
    return <div className="mx-auto mb-2 flex items-center justify-center">{Icon}</div>;
  };

  return (
    <Panel variant="bordered" className={`space-y-3 ${className}`}>
      {renderIcon()}
      <div className="space-y-1">
        <h4 className="text-sm font-semibold text-text">{title}</h4>
        <p className="text-xs font-mono text-muted max-w-sm mx-auto">{displayMessage}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </Panel>
  );
}


