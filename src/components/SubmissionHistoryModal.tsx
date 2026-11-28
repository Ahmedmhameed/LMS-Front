import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { SubmissionVersion } from '../types';
import { History, X, FileText, Download, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SubmissionHistoryModalProps {
  submissionId: number;
  onClose: () => void;
}

export const SubmissionHistoryModal: React.FC<SubmissionHistoryModalProps> = ({
  submissionId,
  onClose,
}) => {
  const { token } = useAuth();
  const [versions, setVersions] = useState<SubmissionVersion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (!token || !submissionId) return;

    const fetchVersions = async () => {
      try {
        const res = await callApi('GET', `/submissions/${submissionId}/versions`, { token });
        if (isMounted && res.data) {
          setVersions(res.data as SubmissionVersion[]);
        }
      } catch {
        // ignore
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void fetchVersions();
    return () => { isMounted = false; };
  }, [submissionId, token]);

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex justify-between items-center border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2 text-text">
            <History className="w-5 h-5 text-action-link" />
            <h3 className="text-lg font-bold">Submission Version History</h3>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-muted">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
          </div>
        ) : versions.length === 0 ? (
          <p className="text-sm text-text-muted text-center py-6">No previous submission versions found.</p>
        ) : (
          <div className="overflow-y-auto space-y-4 pe-1">
            {versions.map(v => (
              <div
                key={v.id}
                className="p-4 rounded-xl border border-border bg-surface-muted/50 dark:bg-tone-800/40 space-y-3"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold">
                      Version #{v.version_number}
                    </span>
                    {v.is_late ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-danger-100 text-danger-800 text-[10px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> Late ({v.late_duration_minutes}m late, -{v.applied_penalty_points} pts)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-success-100 text-success-800 text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" /> On Time
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-text-muted font-mono">
                    {new Date(v.submitted_at).toLocaleString()}
                  </span>
                </div>

                {v.submission_text && (
                  <div className="text-xs text-secondary p-3 bg-surface rounded-lg border border-border-subtle whitespace-pre-line">
                    {v.submission_text}
                  </div>
                )}

                {v.files && v.files.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Attached Files ({v.files.length})</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {v.files.map(f => (
                        <a
                          key={f.id}
                          href={f.download_url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between p-2 bg-surface rounded-lg border border-border text-xs hover:border-brand-500 transition"
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <FileText className="w-3.5 h-3.5 text-action-link shrink-0" />
                            <span className="truncate">{f.original_name}</span>
                          </span>
                          <Download className="w-3.5 h-3.5 text-text-muted shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
