
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { KpiCard } from '../../components/admin/KpiCard';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { adminOverviewKey } from '../../api/queryKeys';
import { ActivityLogTable } from './ActivityLogTable';
import { Users, BookOpen, Cpu, ShieldCheck, ChevronRight } from 'lucide-react';
import { LoadingState, ErrorState } from '../../components/ui/StateViews';
import { ErrorBoundary } from '../../components/ui/ErrorBoundary';

export function AdminDashboard() {
  const { token } = useAuth();

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: adminOverviewKey(),
    queryFn: () => callApi('GET', '/admin/overview', { token }),
  });

  if (isLoading) {
    return <LoadingState message="Loading system telemetry..." />;
  }

  if (isError || res?.error) {
    return (
      <ErrorState
        title="Failed to load System Telemetry"
        message={res?.error || 'Could not retrieve platform metrics.'}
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
        title="System Overview"
        description="Monitor platform health and active tasks across all courses."
      />

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Users"
          value={kpis.users || 0}
          icon={<Users className="w-5 h-5" />}
          linkTo="/admin/users"
        />
        <KpiCard
          title="Active Courses"
          value={kpis.courses || 0}
          icon={<BookOpen className="w-5 h-5" />}
          linkTo="/admin/courses"
        />
        <KpiCard
          title="Pending Submissions"
          value={kpis.pending_submissions || 0}
          icon={<Cpu className="w-5 h-5" />}
          linkTo="/admin/submissions"
        />
        <KpiCard
          title="AI Success Rate"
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
              <h2 className="font-semibold text-text">Needs Attention</h2>
              <p className="text-sm text-muted">Submissions awaiting review or processing.</p>
            </div>
            
            {needsAttention.length === 0 ? (
              <div className="p-8 text-center text-muted">All clear! No tasks need your attention right now.</div>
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
                      <ChevronRight className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
          
          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-surface-elevated">
              <h2 className="font-semibold text-text">Recent Platform Audit Logs</h2>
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
              <h2 className="font-semibold text-text">Quick Actions</h2>
            </div>
            <div className="divide-y divide-border">
              <Link to="/admin/users" className="flex items-center justify-between p-4 hover:bg-surface-elevated/50 transition-colors text-sm font-medium text-text">
                User Management
                <ChevronRight className="w-4 h-4 text-muted" />
              </Link>
              <Link to="/admin/settings" className="flex items-center justify-between p-4 hover:bg-surface-elevated/50 transition-colors text-sm font-medium text-text">
                AI Gateway Settings
                <ChevronRight className="w-4 h-4 text-muted" />
              </Link>
              <Link to="/admin/analytics" className="flex items-center justify-between p-4 hover:bg-surface-elevated/50 transition-colors text-sm font-medium text-text">
                System Telemetry
                <ChevronRight className="w-4 h-4 text-muted" />
              </Link>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-surface-elevated">
              <h2 className="font-semibold text-text">System Status</h2>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Authentication</span>
                <StatusBadge status="Healthy" type="system" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">AI API Rate Limit</span>
                <span className="text-sm font-medium text-text">60/min</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Primary Provider</span>
                <span className="text-sm font-medium text-text">Groq</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
