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
  let label: string;
  let tone: Tone;
  let Icon: typeof Activity;

  switch (status.toLowerCase()) {
    // Assignment & Course Statuses
    case "draft":
    case "in_progress":
    case "in progress":
      label = status.toLowerCase() === "draft" ? "Draft" : "In progress";
      tone = "neutral";
      Icon = FileEdit;
      break;
    case "published":
      label = "Published";
      tone = "success";
      Icon = CheckCircle2;
      break;
    case "closed":
      label = "Closed";
      tone = "neutral";
      Icon = XCircle;
      break;
    case "archived":
      label = "Archived";
      tone = "neutral";
      Icon = EyeOff;
      break;

    // Release modes
    case "auto_release":
      label = "Auto release";
      tone = "info";
      Icon = Eye;
      break;
    case "review_required":
      label = "Review required";
      tone = "warning";
      Icon = EyeOff;
      break;

    // Submission Statuses
    case "submitted":
      label = "Submitted";
      tone = "info";
      Icon = Clock;
      break;
    case "processing":
      label = "Processing";
      tone = "warning";
      Icon = Activity;
      break;
    case "graded":
      label = "Awaiting review";
      tone = "warning";
      Icon = Clock;
      break;
    case "released":
      label = "Released";
      tone = "success";
      Icon = CheckCircle2;
      break;

    // System Statuses
    case "healthy":
    case "operational":
      label = status.charAt(0).toUpperCase() + status.slice(1);
      tone = "success";
      Icon = CheckCircle;
      break;
    case "degraded":
      label = "Degraded";
      tone = "warning";
      Icon = AlertCircle;
      break;
    case "down":
    case "error":
      label = "Down";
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
    info: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    neutral: "bg-surface-elevated text-muted border-border"
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${toneClasses[tone]} ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}
