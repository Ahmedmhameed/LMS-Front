import { useState, useTransition } from 'react';
import type { CallApiResponse, HttpMethod } from '../api/client';
import { Send, Clock, AlertCircle, CheckCircle2, ServerCrash, Ban } from 'lucide-react';

const isFileValue = (v: unknown): v is File =>
  typeof File !== 'undefined' && v instanceof File;

export interface RequestField {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'json' | 'file' | 'select';
  defaultValue?: unknown;
  required?: boolean;
  /** Options for type: 'select' (e.g. model keys or roles). */
  options?: string[];
}

export interface PathParam {
  name: string;
  description?: string;
}

export interface EndpointCardProps {
  title: string;
  method: HttpMethod;
  path: string;
  description: string;
  requestFields?: RequestField[];
  pathParams?: PathParam[];
  onSend: (resolvedPath: string, body?: unknown) => Promise<CallApiResponse>;
}

const getMethodColor = (method: HttpMethod) => {
  switch (method) {
    case 'GET': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'POST': return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'PUT': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    case 'DELETE': return 'bg-red-500/10 text-red-500 border-red-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

const getStatusColor = (status: number | null) => {
  if (!status) return 'text-red-500 bg-red-500/10'; // Network error
  if (status === 429) return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
  if (status >= 200 && status < 300) return 'text-green-500 bg-green-500/10 border-green-500/20';
  if (status >= 400 && status < 500) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
  return 'text-red-500 bg-red-500/10 border-red-500/20';
};

export function EndpointCard({
  title,
  method,
  path,
  description,
  requestFields = [],
  pathParams = [],
  onSend,
}: EndpointCardProps) {
  const [isPending, startTransition] = useTransition();
  const [response, setResponse] = useState<CallApiResponse | null>(null);

  // Initialize state for path params and body fields
  const [paramValues, setParamValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    pathParams.forEach(p => (initial[p.name] = ''));
    return initial;
  });

  const [fieldValues, setFieldValues] = useState<Record<string, unknown>>(() => {
    const initial: Record<string, unknown> = {};
    requestFields.forEach(f => {
      initial[f.name] = f.defaultValue !== undefined ? f.defaultValue : (f.type === 'boolean' ? false : '');
    });
    return initial;
  });

  const handleParamChange = (name: string, value: string) => {
    setParamValues(prev => ({ ...prev, [name]: value }));
  };

  const handleFieldChange = (name: string, value: unknown) => {
    setFieldValues(prev => ({ ...prev, [name]: value }));
  };

  const handleSend = () => {
    startTransition(async () => {
      setResponse(null);

      try {
        // Resolve path
        let resolvedPath = path;
        pathParams.forEach(p => {
          const val = paramValues[p.name] || `{${p.name}}`;
          resolvedPath = resolvedPath.replace(`{${p.name}}`, val);
        });

        // Prepare body
        let body: Record<string, unknown> | FormData | undefined = undefined;
        if (requestFields.length > 0) {
          const hasFile = requestFields.some(f => f.type === 'file');
          const raw: Record<string, unknown> = {};
          requestFields.forEach(f => {
            let val = fieldValues[f.name];
            if (f.type === 'number' && typeof val === 'string' && val !== '') val = Number(val);
            if (f.type === 'json' && typeof val === 'string' && val.trim() !== '') {
              try {
                val = JSON.parse(val);
              } catch {
                // Ignore parse error here
              }
            }
            if (val !== '' || isFileValue(val) || f.required) {
              raw[f.name] = val;
            }
          });

          if (hasFile) {
            // multipart/form-data: send files as-is, everything else as strings/JSON.
            const fd = new FormData();
            for (const [k, v] of Object.entries(raw)) {
              if (isFileValue(v)) {
                fd.append(k, v);
              } else if (typeof v === 'object' && v !== null) {
                fd.append(k, JSON.stringify(v));
              } else if (v !== '' && v !== undefined && v !== null) {
                fd.append(k, String(v));
              }
            }
            body = fd;
          } else {
            body = raw;
          }
        }

        const result = await onSend(resolvedPath, body);
        setResponse(result);
      } catch (err: unknown) {
        setResponse({
          status: null,
          data: null,
          message: null,
          meta: null,
          errors: null,
          token: null,
          error: err instanceof Error ? err.message : String(err),
          normalizedError: {
            message: err instanceof Error ? err.message : String(err),
            status: null,
            isNetworkError: true,
            isRateLimited: false,
            isUnauthorized: false,
            isForbidden: false,
            isNotFound: false,
            isServerError: false,
            originalError: err,
          },
          durationMs: 0,
          empty: false,
        });
      }
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm transition-all hover:border-slate-700">
      <div className="p-5 border-b border-slate-800/60">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              {title}
            </h3>
            <p className="text-sm text-slate-400 mt-1">{description}</p>
          </div>
          <div className={`px-2.5 py-1 rounded border text-xs font-bold tracking-wider ${getMethodColor(method)}`}>
            {method}
          </div>
        </div>

        <div className="font-mono text-sm bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 text-slate-300 mt-4 overflow-x-auto">
          {path.split(/(\{.*?\})/).map((part, i) => {
            if (part.startsWith('{') && part.endsWith('}')) {
              return <span key={i} className="text-amber-400 font-bold">{part}</span>;
            }
            return <span key={i}>{part}</span>;
          })}
        </div>
      </div>

      <div className="p-5 bg-slate-900/50">
        {pathParams.length > 0 && (
          <div className="mb-5 space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Path Parameters</h4>
            {pathParams.map(param => (
              <div key={param.name} className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-sm font-mono text-amber-400 sm:w-1/4">
                  {param.name}
                </label>
                <input
                  type="text"
                  value={paramValues[param.name]}
                  onChange={e => handleParamChange(param.name, e.target.value)}
                  placeholder={param.description || `Enter ${param.name}`}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>
            ))}
          </div>
        )}

        {requestFields.length > 0 && (
          <div className="mb-5 space-y-4">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Request Body</h4>
            <div className="grid grid-cols-1 gap-4">
              {requestFields.map(field => (
                <div key={field.name} className="flex flex-col gap-1.5">
                  <label className="text-sm font-mono text-slate-300 flex items-center gap-2">
                    {field.name}
                    {field.required && <span className="text-red-400 text-xs">*</span>}
                    <span className="text-xs text-slate-500 px-1.5 py-0.5 rounded bg-slate-800">{field.type}</span>
                  </label>
                  
                  {field.type === 'boolean' ? (
                    <label className="flex items-center gap-2 mt-1 cursor-pointer w-fit">
                      <input
                        type="checkbox"
                        checked={Boolean(fieldValues[field.name])}
                        onChange={e => handleFieldChange(field.name, e.target.checked)}
                        className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-900"
                      />
                      <span className="text-sm text-slate-400">Enabled</span>
                    </label>
                  ) : field.type === 'json' ? (
                    <div>
                      <textarea
                        value={String(fieldValues[field.name] ?? '')}
                        onChange={e => handleFieldChange(field.name, e.target.value)}
                        rows={4}
                        placeholder={`{\n  "example": true\n}`}
                        className="w-full bg-slate-950 font-mono border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                      />
                      <p className="text-xs text-slate-500 mt-1">Must be valid JSON.</p>
                    </div>
                  ) : field.type === 'file' ? (
                    <input
                      type="file"
                      onChange={e => handleFieldChange(field.name, e.target.files?.[0] ?? '')}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 file:me-3 file:rounded file:border-0 file:bg-blue-600 file:px-3 file:py-1 file:text-white file:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      value={String(fieldValues[field.name] ?? '')}
                      onChange={e => handleFieldChange(field.name, e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                    >
                      <option value="">— select —</option>
                      {(field.options ?? []).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      value={String(fieldValues[field.name] ?? '')}
                      onChange={e => handleFieldChange(field.name, e.target.value)}
                      placeholder={`Enter ${field.name}`}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-800/40">
          <button
            onClick={handleSend}
            disabled={isPending}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Send Request
          </button>
        </div>
      </div>

      {/* Response Panel */}
      {response && (
        <div className="bg-slate-950 border-t border-slate-800 animate-fadeIn">
          <div className="p-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className={`px-2 py-1 rounded text-xs font-bold flex items-center gap-1.5 border ${getStatusColor(response.status)}`}>
                {response.status ? (
                  response.status === 429 ? <Ban className="w-3 h-3" />
                  : response.status >= 200 && response.status < 300 ? <CheckCircle2 className="w-3 h-3" />
                  : <AlertCircle className="w-3 h-3" />
                ) : (
                  <ServerCrash className="w-3 h-3" />
                )}
                {response.status ? `${response.status}` : 'ERR'}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="w-3 h-3" />
                {response.durationMs}ms
              </span>
            </div>
            {response.status === 429 ? (
              <span className="text-xs text-orange-400 bg-orange-400/10 px-2 py-1 rounded">Rate limited</span>
            ) : response.error ? (
               <span className="text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded">Error occurred</span>
            ) : response.empty ? (
               <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded">Success (no content)</span>
            ) : null}
          </div>

          <div className="p-4 max-h-96 overflow-y-auto custom-scrollbar space-y-4">
            {/* Server message (publish, curriculum upload, draft reject, etc.) */}
            {response.message && (
              <div className="text-sm text-emerald-300 bg-emerald-400/5 border border-emerald-400/20 px-3 py-2 rounded-lg">
                {response.message}
              </div>
            )}

            {/* 429 — visually distinct from generic 4xx */}
            {response.status === 429 && (
              <div className="text-sm text-orange-300 bg-orange-400/10 border border-orange-500/30 px-3 py-2.5 rounded-lg">
                <p className="font-semibold">Rate limit exceeded (429)</p>
                <p className="text-orange-200/80 mt-1">
                  This endpoint is throttled. Wait before retrying — this is expected on the AI generate and answer-save endpoints.
                </p>
              </div>
            )}

            {/* 422 — field-by-field validation errors */}
            {response.errors && (
              <div className="text-sm bg-red-400/5 border border-red-400/20 rounded-lg overflow-hidden">
                <div className="px-3 py-2 text-red-300 font-semibold border-b border-red-400/20">
                  Validation failed
                </div>
                <ul className="divide-y divide-red-400/10">
                  {Object.entries(response.errors).map(([field, messages]) => (
                    <li key={field} className="px-3 py-2">
                      <span className="font-mono text-red-300 text-xs">{field}</span>
                      <ul className="mt-1 space-y-0.5">
                        {messages.map((msg, i) => (
                          <li key={i} className="text-red-200/90 text-xs">{msg}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Non-validation error with no body to pretty-print */}
            {response.error && !response.data && !response.errors && response.status !== 429 && (
              <div className="text-sm text-red-400 font-mono">{response.error}</div>
            )}

            {/* Success body (envelope data, or whole body when no envelope) */}
            {response.data !== null && (
              <>
                <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap break-words">
                  {JSON.stringify(response.data, null, 2)}
                </pre>

                {/* Pagination meta */}
                {response.meta && (
                  <div className="text-xs text-slate-400 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 font-mono">
                    <span className="text-slate-500">meta:</span> page {response.meta.current_page ?? '?'} / {response.meta.last_page ?? '?'}
                    {' · '}per page {response.meta.per_page ?? '?'} · total {response.meta.total ?? '?'}
                  </div>
                )}
              </>
            )}

            {/* Empty but successful body (204, {} on enroll 201) */}
            {response.data === null && !response.message && !response.errors && response.error === null && (
              <div className="text-sm text-slate-400 italic">Success — no response body.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
