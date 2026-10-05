import { useQuery } from "@tanstack/react-query";
import { callApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Loader2, BarChart3, TrendingUp, AlertCircle } from "lucide-react";
import { adminAnalyticsKey } from "../../api/queryKeys";
import { Panel } from "../../components/ui/Panel";

import type { AnalyticsResponseData } from "../../types";

export function AdminAnalytics() {
  const { token } = useAuth();

  const { data: res, isLoading, error } = useQuery({
    queryKey: adminAnalyticsKey(),
    queryFn: () => callApi("GET", "/admin/analytics", { token }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Panel variant="bordered" className="p-4 bg-rose-500/10 border-rose-500/20 text-rose-400 font-mono text-xs">
        <AlertCircle className="w-4 h-4 inline-block me-2" />
        Failed to load platform analytics telemetry.
      </Panel>
    );
  }

  const analytics = res?.data as AnalyticsResponseData | undefined;

  if (!analytics) {
    return (
      <Panel variant="bordered" className="p-8 text-center bg-surface-elevated">
        <BarChart3 className="w-8 h-8 text-disabled mx-auto mb-2" />
        <p className="text-xs text-muted">No analytics data available for display.</p>
      </Panel>
    );
  }

  const hasTimeSeriesData = analytics.time_series.some(
    (item) => item.count > 0,
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-text">Platform Telemetry & Analytics</h3>
        <p className="text-xs text-muted mt-0.5">Global system stats, AI evaluation throughput, and human calibration rates</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analytics.stats && (
          <>
            <Panel variant="bordered" className="p-5 bg-surface-elevated">
              <p className="text-xs font-mono uppercase tracking-wider text-muted">Total Users</p>
              <p className="text-2xl font-mono font-bold text-text mt-2">
                {analytics.stats.users}
              </p>
            </Panel>
            <Panel variant="bordered" className="p-5 bg-surface-elevated">
              <p className="text-xs font-mono uppercase tracking-wider text-muted">Total Courses</p>
              <p className="text-2xl font-mono font-bold text-text mt-2">
                {analytics.stats.courses}
              </p>
            </Panel>
          </>
        )}
        {analytics.ai_metrics && (
          <>
            <Panel variant="bordered" className="p-5 bg-surface-elevated">
              <p className="text-xs font-mono uppercase tracking-wider text-accent-teal">AI Graded</p>
              <p className="text-2xl font-mono font-bold text-accent-teal mt-2">
                {analytics.ai_metrics.ai_graded}
              </p>
            </Panel>
            <Panel variant="bordered" className="p-5 bg-surface-elevated">
              <p className="text-xs font-mono uppercase tracking-wider text-primary">Override Rate</p>
              <p className="text-2xl font-mono font-bold text-primary mt-2">
                {analytics.ai_metrics.override_rate.toFixed(1)}%
              </p>
              <p className="text-[10px] font-mono text-muted mt-1">
                {analytics.ai_metrics.overridden} overridden
              </p>
            </Panel>
          </>
        )}
      </div>

      {analytics.course_override_rates.length > 0 && (
        <Panel variant="bordered" className="p-5 bg-surface-elevated space-y-4">
          <h4 className="font-semibold text-sm text-text flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Course Calibration Rates
          </h4>
          <div className="space-y-3">
            {analytics.course_override_rates.map((course) => (
              <div
                key={course.name}
                className="flex items-center justify-between py-1.5 border-b border-border last:border-0"
              >
                <span className="text-xs font-medium text-text">{course.name}</span>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="text-muted">
                    {course.ai_graded} AI graded
                  </span>
                  <span className="font-bold text-primary w-16 text-end">
                    {course.rate.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {!hasTimeSeriesData && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-md p-3.5 text-xs font-mono text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Time-series graph telemetry is initializing. Visual charts will render automatically upon data accumulation.
          </span>
        </div>
      )}

      {analytics.range && (
        <p className="text-[11px] font-mono text-disabled">
          Reporting Window: {analytics.range.from} to {analytics.range.to}
          {analytics.range.course_id
            ? ` (Course #${analytics.range.course_id})`
            : " (Global Scope)"}
        </p>
      )}
    </div>
  );
}

