import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface BulkActionBarProps {
  selectedCount: number;
  onClear: () => void;
  actions: ReactNode;
}

export function BulkActionBar({ selectedCount, onClear, actions }: BulkActionBarProps) {
  const { t } = useTranslation();
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-[calc(50%+8rem)] z-40 animate-in slide-in-from-bottom-8 fade-in duration-300">
      <div className="bg-surface-elevated border border-indigo-500/30 shadow-2xl rounded-2xl p-2 flex items-center gap-4">
        <div className="flex items-center gap-2 ps-3 pe-4 border-e border-border">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold font-mono">
            {selectedCount}
          </span>
          <span className="text-sm font-medium text-text whitespace-nowrap">
            {t("ui.selected2")}
          </span>
          <button
            onClick={onClear}
            className="ms-2 p-1 text-muted hover:text-text hover:bg-surface rounded transition-colors"
            aria-label={t("ui.clearSelection")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2 pe-2" aria-live="polite">
          {actions}
        </div>
      </div>
    </div>
  );
}
