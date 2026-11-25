import { useTranslation } from "react-i18next";
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Loader2, Save, AlertCircle } from 'lucide-react';
import { AiHealthBadge } from './AiHealthBadge';
import { adminAiSettingsKey } from '../../api/queryKeys';
import { Panel, PanelHeader, PanelContent } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';

import type { AiSettingsData } from '../../types';

export function AiSettingsForm() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [primaryModel, setPrimaryModel] = useState('');
  const [fallbackModel, setFallbackModel] = useState('');
  const [timeoutMs, setTimeoutMs] = useState('');
  const [maxRetries, setMaxRetries] = useState('');
  const [tokenLimit, setTokenLimit] = useState('');
  const [temperature, setTemperature] = useState('');
  const [gradingMode, setGradingMode] = useState('review_required');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: res, isLoading, error: fetchError } = useQuery({
    queryKey: adminAiSettingsKey(),
    queryFn: () => callApi('GET', '/admin/ai-settings', { token }),
  });

  useEffect(() => {
    if (res?.data) {
      const settings = res.data as AiSettingsData;
      // Syncing async query data into form state; this is a deliberate initialization pattern.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPrimaryModel(settings.primary_model);
      setFallbackModel(settings.fallback_model);
      setTimeoutMs(String(settings.timeout_ms));
      setMaxRetries(String(settings.max_retries));
      setTokenLimit(String(settings.token_limit));
      setTemperature(String(settings.temperature));
      setGradingMode(settings.grading_mode);
    }
  }, [res]);

  const updateMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      callApi('PUT', '/admin/ai-settings', { token, body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminAiSettingsKey() });
      setSaving(false);
      setError('');
    },
    onError: (err: Error) => {
      setError(err.message);
      setSaving(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const body = {
      primary_model: primaryModel,
      fallback_model: fallbackModel,
      timeout_ms: Number(timeoutMs),
      max_retries: Number(maxRetries),
      token_limit: Number(tokenLimit),
      temperature: Number(temperature),
      auto_release: gradingMode === 'auto_release',
      review_required: gradingMode === 'review_required',
    };
    await updateMutation.mutateAsync(body);
  };

  const rawRes = res as unknown as { models?: Record<string, { provider: string; id: string; label: string }> } | undefined;
  const models = rawRes?.models;
  const modelEntries = models ? Object.entries(models) : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-accent-teal" />
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="bg-danger/10 border border-danger/30 text-danger px-4 py-3 rounded text-xs font-mono">
        {t("ui.failedToLoadAiSettings")}
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-display font-bold text-text tracking-tight">
            {t("ui.aiGatewaySettingsParameters")}
          </h3>
          <p className="text-xs font-mono text-muted mt-0.5">
            {t("ui.modelOrchestrationFallbackChainsAndLatencyBounds")}
          </p>
        </div>
        <AiHealthBadge />
      </div>

      <Panel variant="bordered">
        <PanelHeader>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-subtle">
            {t("ui.gatewayControlPanel")}
          </span>
        </PanelHeader>
        <PanelContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-danger/10 border border-danger/30 text-danger px-3.5 py-2.5 rounded text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.primaryModel")}
                </label>
                <select
                  value={primaryModel}
                  onChange={e => setPrimaryModel(e.target.value)}
                  className="w-full bg-surface border border-border rounded px-3 py-2 text-xs font-mono text-text focus:ring-2 focus:ring-accent-teal/40"
                >
                  {modelEntries.map(([key, model]) => (
                    <option key={key} value={key}>
                      {model.label} ({model.provider})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.fallbackModel")}
                </label>
                <select
                  value={fallbackModel}
                  onChange={e => setFallbackModel(e.target.value)}
                  className="w-full bg-surface border border-border rounded px-3 py-2 text-xs font-mono text-text focus:ring-2 focus:ring-accent-teal/40"
                >
                  {modelEntries.map(([key, model]) => (
                    <option key={key} value={key}>
                      {model.label} ({model.provider})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.timeoutMs")}
                </label>
                <input
                  type="number"
                  min={500}
                  max={120000}
                  value={timeoutMs}
                  onChange={e => setTimeoutMs(e.target.value)}
                  required
                  className="w-full bg-surface border border-border rounded px-3 py-2 text-xs font-mono text-text focus:ring-2 focus:ring-accent-teal/40"
                />
                <p className="text-[10px] font-mono text-muted mt-1">{t("ui.min500msMax120000ms")}</p>
              </div>
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.maxRetries")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={maxRetries}
                  onChange={e => setMaxRetries(e.target.value)}
                  required
                  className="w-full bg-surface border border-border rounded px-3 py-2 text-xs font-mono text-text focus:ring-2 focus:ring-accent-teal/40"
                />
                <p className="text-[10px] font-mono text-muted mt-1">{t("ui.min1RetryMax10Retries")}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.tokenLimit")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={128000}
                  value={tokenLimit}
                  onChange={e => setTokenLimit(e.target.value)}
                  required
                  className="w-full bg-surface border border-border rounded px-3 py-2 text-xs font-mono text-text focus:ring-2 focus:ring-accent-teal/40"
                />
                <p className="text-[10px] font-mono text-muted mt-1">{t("ui.min1Max128000")}</p>
              </div>
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.temperature")}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={2}
                  value={temperature}
                  onChange={e => setTemperature(e.target.value)}
                  required
                  className="w-full bg-surface border border-border rounded px-3 py-2 text-xs font-mono text-text focus:ring-2 focus:ring-accent-teal/40"
                />
                <p className="text-[10px] font-mono text-muted mt-1">{t("ui.min00Max20")}</p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                {t("ui.gradingMode2")}
              </label>
              <select
                value={gradingMode}
                onChange={e => setGradingMode(e.target.value)}
                className="w-full bg-surface border border-border rounded px-3 py-2 text-xs font-sans text-text focus:ring-2 focus:ring-accent-teal/40"
              >
                <option value="review_required">{t("ui.reviewRequiredHumanCalibrationMandatory")}</option>
                <option value="auto_release">{t("ui.autoReleaseDirectSignalOutput")}</option>
              </select>
            </div>

            <div className="flex items-center justify-end pt-2">
              <Button
                type="submit"
                disabled={saving}
                isLoading={saving}
                variant="primary"
                size="md"
              >
                <Save className="w-4 h-4" />
                {t("ui.saveGatewaySettings")}
              </Button>
            </div>
          </form>
        </PanelContent>
      </Panel>
    </div>
  );
}
