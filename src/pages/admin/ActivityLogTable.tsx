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
  const { token } = useAuth();
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: adminActivityLogKey(page, category),
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page) });
      if (category) params.set('category', category);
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
    return <LoadingState message="Fetching system audit log stream..." />;
  }

  if (error || data?.error) {
    return (
      <ErrorState
        title="Failed to load audit logs"
        message={data?.error || 'Unable to retrieve audit activity logs.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-text">System Audit Log</h3>
          <p className="text-xs text-muted mt-0.5">Telemetry tracking administrative and AI pipeline operations</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-muted" />
          <select
            value={category}
            onChange={e => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="bg-surface border border-border text-text rounded-md px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-primary transition-colors"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Panel variant="bordered" className="p-0 overflow-hidden bg-surface-elevated">
        <div className="overflow-x-auto"><Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead className="w-16 font-mono text-xs uppercase tracking-wider text-muted">ID</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-wider text-muted">Description</TableHead>
              <TableHead className="w-28 font-mono text-xs uppercase tracking-wider text-muted">Category</TableHead>
              <TableHead className="w-36 font-mono text-xs uppercase tracking-wider text-muted">Actor</TableHead>
              <TableHead className="w-40 font-mono text-xs uppercase tracking-wider text-muted">Subject</TableHead>
              <TableHead className="w-44 font-mono text-xs uppercase tracking-wider text-muted">Timestamp</TableHead>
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
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      : 'bg-primary/10 text-primary border-primary/20'
                  }`}>
                    {log.category}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted">{log.actor || 'System'}</TableCell>
                <TableCell className="font-mono text-xs text-muted">
                  {log.subject_type}#{log.subject_id}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted">
                  {new Date(log.created_at).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
            {logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-xs font-mono text-muted">
                  No audit log telemetry events recorded.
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
            Showing {(meta.current_page - 1) * meta.per_page + 1} to{' '}
            {Math.min(meta.current_page * meta.per_page, meta.total)} of {meta.total} events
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
              Page {meta.current_page} of {meta.last_page}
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

