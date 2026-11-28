import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';
import { adminAiSettingsKey } from '../../api/queryKeys';
import { SignalDot } from '../../components/ui/SignalDot';

import type { AiSettingsHealth } from '../../types';

export function AiHealthBadge() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data: res, isLoading, error } = useQuery({
    queryKey: adminAiSettingsKey(),
    queryFn: () => callApi('GET', '/admin/ai-settings', { token }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted text-xs font-mono">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-teal" />
        {t("ui.testingAiLatency")}
      </div>
    );
  }

  if (error || !res?.data) {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-danger/10 text-danger border border-danger/30 text-xs font-mono">
        <SignalDot status="alert" size="sm" />
        {t("ui.gatewayUnreachable")}
      </div>
    );
  }

  const rawRes = res as unknown as { health?: AiSettingsHealth } | undefined;
  const health = rawRes?.health;

  if (health?.healthy) {
    return (
      <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-surface-elevated border border-border text-xs font-mono text-text">
        <SignalDot status="confirmed" size="sm" />
        <span>{t("ui.gatewayHealthy")}</span>
        {health.latency_ms !== null && (
          <span className="text-muted font-semibold">{health.latency_ms}{t("ui.ms")}</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-warning-500/10 text-warning-500 border border-warning-500/30 text-xs font-mono">
      <SignalDot status="needs_review" size="sm" pulse />
      <span>{health?.error ? t("ui.degradedSignal") : t("ui.gatewayStatusUnknown")}</span>
      {health?.error && <span className="truncate max-w-[120px]">({health.error})</span>}
    </div>
  );
}
