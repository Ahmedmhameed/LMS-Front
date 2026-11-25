import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Dialog } from "./Dialog";
import { Button } from "./Button";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  variant?: "danger" | "primary" | "secondary";
  isLoading?: boolean;
  children?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  description,
  confirmLabel,
  cancelLabel,
  isDestructive = false,
  variant,
  isLoading = false,
  children,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const displayMessage = message || description;
  const buttonVariant = variant || (isDestructive ? "danger" : "primary");

  const headerTitle = (
    <div className="flex items-center gap-3">
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
          isDestructive || buttonVariant === "danger"
            ? "bg-danger/15 text-danger"
            : "bg-primary/10 text-primary-light"
        }`}
      >
        <AlertTriangle className="w-5 h-5" />
      </div>
      <span className="text-base font-semibold text-text">{title}</span>
    </div>
  );

  const footerActions = (
    <>
      <Button variant="ghost" size="sm" onClick={onCancel} disabled={isLoading}>
        {cancelLabel ?? t("ui.cancel")}
      </Button>
      <Button
        variant={buttonVariant}
        size="sm"
        onClick={onConfirm}
        isLoading={isLoading}
      >
        {confirmLabel ?? t("ui.confirm")}
      </Button>
    </>
  );

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onCancel}
      title={headerTitle}
      footer={footerActions}
      maxWidth="md"
    >
      <div className="space-y-3">
        {displayMessage && (
          <p className="text-xs font-mono text-muted leading-relaxed">{displayMessage}</p>
        )}
        {children}
      </div>
    </Dialog>
  );
}
