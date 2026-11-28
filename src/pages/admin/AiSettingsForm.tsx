import { useTranslation } from "react-i18next";
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Loader2, Save, AlertCircle } from 'lucide-react';
import { AiHealthBadge } from './AiHealthBadge';
import { adminAiSettingsKey } from '../../api/queryKeys';
import { Panel, PanelHeader, PanelContent } from '../../components/ui/Panel';
import { formatDateTime } from '../../i18n/format';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Button } from '../../components/ui/Button';

import type { AiSettingsData } from '../../types';

type CredentialStatus = {
  configured: boolean;
  stored: boolean;
  masked: string | null;
  updated_at: string | null;
  updated_by: number | null;
};

type Credentials = {
  api_key: CredentialStatus;
  base_url: CredentialStatus & { value: string | null };
};

type CredentialPath = 'api-key' | 'base-url';
type ConnectionResult = { ok: boolean; status: number; latency_ms: number };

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
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CredentialPath | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connection, setConnection] = useState<ConnectionResult | null>(null);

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

  const settings = res?.data as (AiSettingsData & { credentials?: Credentials }) | undefined;
  const credentials = settings?.credentials;
  const currentUrl = credentials?.base_url.value ?? '';
  const busy = saving || deleting || testing;

  const settingsChanged = settings !== undefined && (
    primaryModel !== settings.primary_model || fallbackModel !== settings.fallback_model ||
    timeoutMs !== String(settings.timeout_ms) || maxRetries !== String(settings.max_retries) ||
    tokenLimit !== String(settings.token_limit) || temperature !== String(settings.temperature) ||
    gradingMode !== settings.grading_mode
  );
  const urlChanged = baseUrl !== null && baseUrl.trim() !== '' && baseUrl.trim() !== currentUrl;
  const changed = settingsChanged || apiKey !== '' || urlChanged;

  const refreshSettings = () => queryClient.invalidateQueries({ queryKey: adminAiSettingsKey() });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!settings || !changed || busy) return;
    setSaving(true);
    setError('');
    try {
      const body: Record<string, string | number | boolean> = {};
      if (primaryModel !== settings.primary_model) body.primary_model = primaryModel;
      if (fallbackModel !== settings.fallback_model) body.fallback_model = fallbackModel;
      if (timeoutMs !== String(settings.timeout_ms)) body.timeout_ms = Number(timeoutMs);
      if (maxRetries !== String(settings.max_retries)) body.max_retries = Number(maxRetries);
      if (tokenLimit !== String(settings.token_limit)) body.token_limit = Number(tokenLimit);
      if (temperature !== String(settings.temperature)) body.temperature = Number(temperature);
      if (gradingMode !== settings.grading_mode) body.auto_release = gradingMode === 'auto_release';
      if (apiKey !== '') body.api_key = apiKey;
      if (urlChanged) body.base_url = baseUrl.trim();

      // Bypass the mutation cache so request variables never retain the credential.
      const result = await callApi('PUT', '/admin/ai-settings', { token, body });
      if (result.error) {
        setError(t('ui.aiSettingsSaveFailed'));
        return;
      }
      setApiKey('');
      setBaseUrl(null);
      setConnection(null);
      await refreshSettings();
    } finally {
      setSaving(false);
    }
  };

  const deleteCredential = async () => {
    if (!pendingDelete || busy) return;
    setDeleting(true);
    setError('');
    try {
      const result = await callApi('DELETE', `/admin/ai-settings/${pendingDelete}`, { token });
      if (result.error) {
        setError(t('ui.aiCredentialDeleteFailed'));
        return;
      }
      if (pendingDelete === 'api-key') setApiKey('');
      if (pendingDelete === 'base-url') setBaseUrl(null);
      setPendingDelete(null);
      setConnection(null);
      await refreshSettings();
    } finally {
      setDeleting(false);
    }
  };

  const testConnection = async () => {
    if (busy) return;
    setTesting(true);
    setConnection(null);
    try {
      const result = await callApi('POST', '/admin/ai-settings/test', { token });
      setConnection(result.error || !result.data
        ? { ok: false, status: result.status ?? 0, latency_ms: result.durationMs }
        : result.data as ConnectionResult);
    } finally {
      setTesting(false);
    }
  };

  const credentialStatus = (credential?: CredentialStatus) => (
    <div className="space-y-1 text-xs text-muted">
      <p>{credential?.configured
        ? credential.masked
          ? t('ui.aiCredentialMasked', { mask: credential.masked })
          : t('ui.aiCredentialConfigured')
        : t('ui.aiCredentialNotConfigured')}</p>
      {credential?.updated_at && (
        <p>{t('ui.aiCredentialUpdated', {
          date: formatDateTime(new Date(credential.updated_at)),
          admin: credential.updated_by,
        })}</p>
      )}
    </div>
  );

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

  if (fetchError || res?.error) {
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

            <fieldset disabled={busy} className="grid gap-4 md:grid-cols-2">
              <legend className="mb-2 text-sm font-semibold">{t('ui.aiCredentials')}</legend>
              <div className="min-w-0 space-y-2">
                <label htmlFor="ai-api-key" className="block text-xs">{t('ui.aiApiKey')}</label>
                {credentialStatus(credentials?.api_key)}
                <input
                  id="ai-api-key"
                  type="password"
                  autoComplete="new-password"
                  dir="ltr"
                  minLength={20}
                  maxLength={200}
                  value={apiKey}
                  onChange={event => setApiKey(event.target.value)}
                  placeholder={t('ui.aiKeyPlaceholder')}
                  className="w-full rounded border border-border bg-surface p-2 text-xs text-text"
                />
                <Button type="button" variant="danger" size="sm" disabled={!credentials?.api_key.stored}
                  onClick={() => setPendingDelete('api-key')}>{t('ui.aiDeleteKey')}</Button>
              </div>
              <div className="min-w-0 space-y-2">
                <label htmlFor="ai-base-url" className="block text-xs">{t('ui.aiBaseUrl')}</label>
                {credentialStatus(credentials?.base_url)}
                <input
                  id="ai-base-url"
                  type="url"
                  dir="ltr"
                  maxLength={255}
                  value={baseUrl ?? currentUrl}
                  onChange={event => setBaseUrl(event.target.value)}
                  className="w-full rounded border border-border bg-surface p-2 text-xs text-text"
                />
                <Button type="button" variant="danger" size="sm" disabled={!credentials?.base_url.stored}
                  onClick={() => setPendingDelete('base-url')}>{t('ui.aiDeleteUrl')}</Button>
              </div>
            </fieldset>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" onClick={testConnection} disabled={busy} isLoading={testing}>
                {t('ui.aiTestConnection')}
              </Button>
              {connection && <p role="status" className="text-sm">
                {t(connection.ok ? 'ui.aiConnectionOk' : 'ui.aiConnectionFailed', {
                  status: connection.status, latency: connection.latency_ms,
                })}
              </p>}
            </div>
            <div className="flex items-center justify-end pt-2">
              <Button
                type="submit"
                disabled={!changed || busy}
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
      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title={t(pendingDelete === 'base-url' ? 'ui.aiDeleteUrl' : 'ui.aiDeleteKey')}
        message={t('ui.aiDeleteCredentialConfirm')}
        isDestructive
        isLoading={deleting}
        onCancel={() => { if (!deleting) setPendingDelete(null); }}
        onConfirm={deleteCredential}
      />
    </div>
  );
}
