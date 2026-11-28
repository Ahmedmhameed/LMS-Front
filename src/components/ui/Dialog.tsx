import { useTranslation } from "react-i18next";
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showCloseButton?: boolean;
}

const maxWidthMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
};

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'md',
  showCloseButton = true,
}) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      aria-modal="true"
      role="dialog"
      className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className={`bg-surface-elevated border dark:border-border rounded-2xl w-full ${maxWidthMap[maxWidth]} p-6 shadow-2xl space-y-4 relative animate-in fade-in zoom-in-95 duration-150`}
      >
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t("admin.closeDialog")}
            className="absolute top-4 end-4 text-text-muted hover:text-text-muted dark:hover:text-tone-200 transition p-1 rounded-lg hover:bg-surface-muted dark:hover:bg-tone-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {(title || description) && (
          <div className="space-y-1 pr-6">
            {title && <h3 className="text-xl font-bold text-text dark:text-white">{title}</h3>}
            {description && <p className="text-sm text-text-muted dark:text-text-muted">{description}</p>}
          </div>
        )}

        <div className="text-text-secondary dark:text-text-secondary">{children}</div>

        {footer && <div className="pt-4 border-t border-tone-100 dark:border-tone-800 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
};
