import type { ReactNode, ComponentType } from "react";
import { Link } from "react-router-dom";

export interface KpiCardProps {
  title?: string;
  label?: string;
  value: string | number;
  icon: ReactNode | ComponentType<{ className?: string }>;
  accent?: "blue" | "teal" | "purple" | "amber" | "emerald";
  trend?: {
    value: string;
    isPositive: boolean;
  };
  linkTo?: string;
}

export function KpiCard({ title, label, value, icon, accent, trend, linkTo }: KpiCardProps) {
  const displayTitle = label || title || "";

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === "function" || (typeof icon === "object" && icon !== null && "render" in icon)) {
      const IconComp = icon as ComponentType<{ className?: string }>;
      return <IconComp className="w-4 h-4" />;
    }
    return icon;
  };

  const accentStyles = {
    blue: "text-primary-light bg-primary/10",
    teal: "text-accent-teal bg-accent-teal/10",
    purple: "text-secondary bg-surface-elevated",
    amber: "text-warning-strong bg-warning/10",
    emerald: "text-success-strong bg-success/10",
  };

  const iconClass = accent ? accentStyles[accent] : "p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400";

  const content = (
    <>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-mono font-medium uppercase tracking-wider text-muted">{displayTitle}</h3>
        <div className={`p-2 rounded-lg ${iconClass}`}>
          {renderIcon()}
        </div>
      </div>
      <div className="flex items-baseline gap-3">
        <div className="text-3xl font-bold font-mono text-text">{value}</div>
        {trend && (
          <div
            className={`text-sm font-medium ${
              trend.isPositive ? "text-success" : "text-danger"
            }`}
          >
            {trend.value}
          </div>
        )}
      </div>
    </>
  );

  const wrapperClass = "block p-5 bg-surface border border-border rounded-xl hover:border-indigo-500/30 hover:shadow-sm transition-all";

  if (linkTo) {
    return (
      <Link to={linkTo} className={wrapperClass}>
        {content}
      </Link>
    );
  }

  return <div className="p-5 bg-surface border border-border rounded-xl">{content}</div>;
}
