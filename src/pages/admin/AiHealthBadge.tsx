import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';
import { adminAiSettingsKey } from '../../api/queryKeys';
import { SignalDot } from '../../components/ui/SignalDot';

import type { AiSettingsHealth } from '../../types';

export function AiHealthBadge() {
  const { token } = useAuth();

  const { data: res, isLoading, error } = useQuery({
    queryKey: adminAiSettingsKey(),
    queryFn: () => callApi('GET', '/admin/ai-settings', { token }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted text-xs font-mono">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-teal" />
        Testing AI latency...
      </div>
    );
  }

  if (error || !res?.data) {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-danger/10 text-danger border border-danger/30 text-xs font-mono">
        <SignalDot status="alert" size="sm" />
        Gateway Unreachable
      </div>
    );
  }

  const rawRes = res as unknown as { health?: AiSettingsHealth } | undefined;
  const health = rawRes?.health;

  if (health?.healthy) {
    return (
      <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-surface-elevated border border-border text-xs font-mono text-text">
        <SignalDot status="confirmed" size="sm" />
        <span>Gateway Healthy</span>
        {health.latency_ms !== null && (
          <span className="text-muted font-semibold">{health.latency_ms}ms</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/30 text-xs font-mono">
      <SignalDot status="needs_review" size="sm" pulse />
      <span>{health?.error ? 'Degraded Signal' : 'Gateway Status Unknown'}</span>
      {health?.error && <span className="truncate max-w-[120px]">({health.error})</span>}
    </div>
  );
}
