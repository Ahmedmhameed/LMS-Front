import { AdminCsvExportButton } from "../../components/admin/AdminCsvExportButton";
import { formatDateTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useState } from 'react';

import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { adminActivityLogKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';

interface ActivityLogEntry {
  id: number;
  description: string;
  category: string;
  created_at: string;
  actor: string | null;
  subject_type: string;
  subject_id: number;
  properties: Record<string, unknown>;
}

const CATEGORIES = ['AI', 'USER', 'SECURITY', 'CONTENT'];

import { LoadingState, ErrorState } from '../../components/ui/StateViews';

export function ActivityLogTable() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const filters = new URLSearchParams(category ? { category } : undefined);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: adminActivityLogKey(page, category),
    queryFn: () => {
      const params = new URLSearchParams(filters);
      params.set('page', String(page));
      return callApi('GET', `/admin/activity-log?${params.toString()}`, { token });
    },
  });

  const rawLogs = data?.data;
  const logs = Array.isArray(rawLogs) ? (rawLogs as ActivityLogEntry[]) : [];
  const meta = data?.meta as
    | {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
      }
    | undefined;

  if (isLoading && page === 1) {
    return <LoadingState message={t("ui.fetchingSystemAuditLogStream")} />;
  }

  if (error || data?.error) {
    return (
      <ErrorState
        title={t("ui.failedToLoadAuditLogs")}
        message={data?.error || t("ui.unableToRetrieveAuditActivityLogs")}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-text">{t("ui.systemAuditLog")}</h3>
          <p className="text-xs text-muted mt-0.5">{t("ui.telemetryTrackingAdministrativeAndAiPipelineOperations")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-muted" />
          <select
            aria-label={t("ui.category")}
            value={category}
            onChange={e => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="bg-surface border border-border text-text rounded-md px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-primary transition-colors"
          >
            <option value="">{t("ui.allCategories")}</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <AdminCsvExportButton resource="activity-log" filters={filters} />
        </div>
      </div>

      <Panel variant="bordered" className="p-0 overflow-hidden bg-surface-elevated">
        <div className="overflow-x-auto"><Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead className="w-16 font-mono text-xs uppercase tracking-wider text-muted">{t("ui.id")}</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-muted">{t("ui.description")}</TableHead>
              <TableHead className="w-28 font-mono text-xs uppercase tracking-wider text-muted">{t("ui.category")}</TableHead>
              <TableHead className="w-36 font-mono text-xs uppercase tracking-wider text-muted">{t("ui.actor")}</TableHead>
              <TableHead className="w-40 font-mono text-xs uppercase tracking-wider text-muted">{t("ui.subject")}</TableHead>
              <TableHead className="w-44 font-mono text-xs uppercase tracking-wider text-muted">{t("ui.timestamp")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map(log => (
              <TableRow key={log.id} className="border-border hover:bg-surface/50">
                <TableCell className="font-mono text-xs text-muted">#{log.id}</TableCell>
                <TableCell className="font-medium text-xs text-text">{log.description}</TableCell>
                <TableCell>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase ${
                    log.category === 'AI'
                      ? 'bg-accent-teal/10 text-accent-teal border-accent-teal/20'
                      : log.category === 'SECURITY'
                      ? 'bg-danger-500/10 text-danger-400 border-danger-500/20'
                      : 'bg-primary/10 text-primary border-primary/20'
                  }`}>
                    {log.category}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted">{log.actor || t("ui.system")}</TableCell>
                <TableCell className="font-mono text-xs text-muted">
                  {log.subject_type}#{log.subject_id}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted">
                  {formatDateTime(new Date(log.created_at))}
                </TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-xs font-mono text-muted">
                  {t("ui.noAuditLogTelemetryEventsRecorded")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
          </div>
      </Panel>

      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between text-xs font-mono text-muted pt-2">
          <p>
            {t("ui.showing") + " "}{(meta.current_page - 1) * meta.per_page + 1} {t("ui.to")}{' '}
            {Math.min(meta.current_page * meta.per_page, meta.total)} {t("ui.of") + " "}{meta.total} {t("ui.events")}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={meta.current_page === 1}
              className="p-1.5 rounded-md border border-border bg-surface text-muted hover:text-text disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <span>
              {t("ui.page") + " "}{meta.current_page} {t("ui.of") + " "}{meta.last_page}
            </span>
            <button
              onClick={() => setPage(p => Math.min(meta.last_page, p + 1))}
              disabled={meta.current_page === meta.last_page}
              className="p-1.5 rounded-md border border-border bg-surface text-muted hover:text-text disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

