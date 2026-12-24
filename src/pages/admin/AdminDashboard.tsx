import { useTranslation } from "react-i18next";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { adminOverviewKey } from '../../api/queryKeys';
import { ActivityLogTable } from './ActivityLogTable';
import { Users, BookOpen, Cpu, ShieldCheck, ChevronRight } from 'lucide-react';
import { LoadingState, ErrorState } from '../../components/ui/StateViews';
import { ErrorBoundary } from '../../components/ui/ErrorBoundary';

export function AdminDashboard() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: adminOverviewKey(),
    queryFn: () => callApi('GET', '/admin/overview', { token }),
  });

  if (isLoading) {
    return <LoadingState message={t("ui.loadingSystemTelemetry")} />;
  }

  if (isError || res?.error) {
    return (
      <ErrorState
        title={t("ui.failedToLoadSystemTelemetry")}
        message={res?.error || t("ui.couldNotRetrievePlatformMetrics")}
        onRetry={refetch}
      />
    );
  }

  const data = res?.data as any || {};
  const kpis = data.kpis || {};
  const needsAttention = (data.needs_attention || []) as any[];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={t("ui.systemOverview")}
        description={t("ui.monitorPlatformHealthAndActiveTasksAcross")}
      />

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title={t("ui.totalUsers")}
          value={kpis.users || 0}
          icon={<Users className="w-5 h-5" />}
          linkTo="/admin/users"
        />
        <KpiCard
          title={t("ui.activeCourses")}
          value={kpis.courses || 0}
          icon={<BookOpen className="w-5 h-5" />}
          linkTo="/admin/courses"
        />
        <KpiCard
          title={t("ui.pendingSubmissions")}
          value={kpis.pending_submissions || 0}
          icon={<Cpu className="w-5 h-5" />}
          linkTo="/admin/submissions"
        />
        <KpiCard
          title={t("ui.aiSuccessRate")}
          value={`${kpis.success_rate || 0}%`}
          icon={<ShieldCheck className="w-5 h-5" />}
          linkTo="/admin/analytics"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-surface-elevated">
              <h2 className="font-semibold text-text">{t("ui.needsAttention")}</h2>
              <p className="text-sm text-muted">{t("ui.submissionsAwaitingReviewOrProcessing")}</p>
            </div>
            
            {needsAttention.length === 0 ? (
              <div className="p-8 text-center text-muted">{t("ui.allClearNoTasksNeedYourAttention")}</div>
            ) : (
              <div className="divide-y divide-border">
                {needsAttention.map((sub) => (
                  <Link 
                    key={sub.id} 
                    to={`/admin/submissions?search=${sub.student?.name}`}
                    className="flex items-center justify-between p-4 hover:bg-surface-elevated/50 transition-colors group"
                  >
                    <div>
                      <div className="font-medium text-text">{sub.student?.name}</div>
                      <div className="text-sm text-muted">{sub.assignment?.title} &bull; {sub.assignment?.course?.name}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={sub.status} />
                      <ChevronRight className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity rtl:rotate-180" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
          
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-surface-elevated">
              <h2 className="font-semibold text-text">{t("ui.recentPlatformAuditLogs")}</h2>
            </div>
            <ErrorBoundary scope="feature" fallbackTitle="Audit Log Error" fallbackMessage="Could not render activity log stream.">
              <div className="p-4">
                <ActivityLogTable />
              </div>
            </ErrorBoundary>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-surface-elevated">
              <h2 className="font-semibold text-text">{t("ui.quickActions")}</h2>
            </div>
            <div className="divide-y divide-border">
              <Link to="/admin/users" className="flex items-center justify-between p-4 hover:bg-surface-elevated/50 transition-colors text-sm font-medium text-text">
                {t("ui.userManagement")}
                <ChevronRight className="w-4 h-4 text-muted rtl:rotate-180" />
              </Link>
              <Link to="/admin/settings" className="flex items-center justify-between p-4 hover:bg-surface-elevated/50 transition-colors text-sm font-medium text-text">
                {t("ui.aiGatewaySettings")}
                <ChevronRight className="w-4 h-4 text-muted rtl:rotate-180" />
              </Link>
              <Link to="/admin/analytics" className="flex items-center justify-between p-4 hover:bg-surface-elevated/50 transition-colors text-sm font-medium text-text">
                {t("ui.systemTelemetry")}
                <ChevronRight className="w-4 h-4 text-muted rtl:rotate-180" />
              </Link>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-surface-elevated">
              <h2 className="font-semibold text-text">{t("ui.systemStatus")}</h2>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">{t("ui.authentication")}</span>
                <StatusBadge status="Healthy" type="system" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">{t("ui.aiApiRateLimit")}</span>
                <span className="text-sm font-medium text-text">{t("ui.60Min")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">{t("ui.primaryProvider")}</span>
                <span className="text-sm font-medium text-text">Groq</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
