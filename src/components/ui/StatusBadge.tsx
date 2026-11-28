import { useTranslation } from "react-i18next";
import {
  CheckCircle2,
  Clock,
  XCircle,
  FileEdit,
  Eye,
  EyeOff,
  Activity,
  AlertCircle,
  CheckCircle
} from "lucide-react";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusBadgeProps {
  status: string;
  type?: "assignment" | "submission" | "course" | "system";
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const { t } = useTranslation();
  let label: string;
  let tone: Tone;
  let Icon: typeof Activity;

  switch (status.toLowerCase()) {
    case "verified":
      label = t("admin.verified");
      tone = "success";
      Icon = CheckCircle2;
      break;

    // Assignment & Course Statuses
    case "draft":
    case "in_progress":
    case "in progress":
      label = status.toLowerCase() === "draft" ? t("statuses.draft") : t("statuses.inProgress");
      tone = "neutral";
      Icon = FileEdit;
      break;
    case "published":
      label = t("statuses.published");
      tone = "success";
      Icon = CheckCircle2;
      break;
    case "closed":
      label = t("statuses.closed");
      tone = "neutral";
      Icon = XCircle;
      break;
    case "archived":
      label = t("statuses.archived");
      tone = "neutral";
      Icon = EyeOff;
      break;

    // Release modes
    case "auto_release":
      label = t("statuses.autoRelease");
      tone = "info";
      Icon = Eye;
      break;
    case "review_required":
      label = t("statuses.reviewRequired");
      tone = "warning";
      Icon = EyeOff;
      break;

    // Submission Statuses
    case "submitted":
      label = t("statuses.submitted");
      tone = "info";
      Icon = Clock;
      break;
    case "processing":
      label = t("statuses.processing");
      tone = "warning";
      Icon = Activity;
      break;
    case "graded":
      label = t("statuses.awaitingReview");
      tone = "warning";
      Icon = Clock;
      break;
    case "released":
      label = t("statuses.released");
      tone = "success";
      Icon = CheckCircle2;
      break;

    // System Statuses
    case "healthy":
    case "operational":
      label = status.toLowerCase() === "healthy" ? t("statuses.healthy") : t("statuses.operational");
      tone = "success";
      Icon = CheckCircle;
      break;
    case "degraded":
      label = t("statuses.degraded");
      tone = "warning";
      Icon = AlertCircle;
      break;
    case "down":
    case "error":
      label = t("statuses.down");
      tone = "danger";
      Icon = XCircle;
      break;
    default:
      label = status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ");
      tone = "neutral";
      Icon = Activity;
      break;
  }

  const toneClasses = {
    success: "bg-success/15 text-success-strong border-success/30",
    warning: "bg-warning/15 text-warning-strong border-warning/30",
    danger: "bg-danger/15 text-danger-strong border-danger/30",
    info: "bg-brand-500/15 text-action-link dark:text-action-link border-brand-500/30",
    neutral: "bg-surface-elevated text-muted border-border"
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${toneClasses[tone]} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}
