import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface DetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: string;
}

export function DetailDrawer({ isOpen, onClose, title, children, width = "max-w-md" }: DetailDrawerProps) {
  const { t } = useTranslation();
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`relative w-full ${width} bg-surface h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-s border-border`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface shrink-0">
          <h2 className="text-lg font-bold text-text truncate">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 text-muted hover:text-text hover:bg-surface-elevated rounded-lg transition-colors"
            aria-label={t("ui.closePanel")}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-canvas">
          {children}
        </div>
      </div>
    </div>
  );
}
