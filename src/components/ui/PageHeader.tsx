import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  backLink?: string;
  onBack?: () => void;
  badge?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  action,
  backLink,
  onBack,
  badge,
  className = '',
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 ${className}`}>
      <div className="space-y-1">
        <div className="flex items-center gap-3 flex-wrap">
          {backLink && (
            <Link
              to={backLink}
              className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-elevated text-muted hover:text-text transition"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            </Link>
          )}

          {onBack && !backLink && (
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-elevated text-muted hover:text-text transition"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
          )}

          <h1 className="text-2xl font-bold text-text tracking-tight">{title}</h1>
          {badge && <div>{badge}</div>}
        </div>

        {description && (
          <p className="text-sm text-muted">{description}</p>
        )}
      </div>

      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
};

// Re-export as AdminPageHeader for backwards compatibility
export const AdminPageHeader = PageHeader;
