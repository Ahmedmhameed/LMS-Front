import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { QuestionImportPreview } from '../types';
import { FileCode, Download, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { toast } from 'sonner';

interface QuestionImportExportWizardProps {
  topicId: number;
  topicTitle: string;
  onClose: () => void;
  onImported?: () => void;
  onSuccess?: () => void;
}

export const QuestionImportExportWizard: React.FC<QuestionImportExportWizardProps> = ({
  topicId,
  topicTitle,
  onClose,
  onImported,
  onSuccess,
}) => {
  const { token } = useAuth();
  const [format, setFormat] = useState<'gift' | 'json'>('gift');
  const [content, setContent] = useState('');
  const [preview, setPreview] = useState<QuestionImportPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handlePreview = async () => {
    if (!token || !content.trim()) return;

    setLoading(true);
    const res = await callApi('POST', `/topics/${topicId}/questions/import/preview`, {
      token,
      body: { content, format },
    });

    if (res.error) {
      toast.error(res.error);
    } else if (res.data) {
      setPreview(res.data as QuestionImportPreview);
    }
    setLoading(false);
  };

  const handleConfirmImport = async () => {
    if (!token || !preview) return;

    const validQuestions = preview.questions.filter(q => q.status === 'valid');
    if (validQuestions.length === 0) {
      toast.warning('No valid questions to import.');
      return;
    }

    setSubmitting(true);
    const res = await callApi('POST', `/topics/${topicId}/questions/import`, {
      token,
      body: { questions: validQuestions },
    });

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(res.message || 'Questions imported successfully.');
      onImported?.();
      onSuccess?.();
      onClose();
    }
    setSubmitting(false);
  };

  const handleExport = async (exportFormat: 'gift' | 'json') => {
    if (!token) return;
    window.open(`/api/v1/topics/${topicId}/questions/export?format=${exportFormat}&token=${token}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-action-link" />
            <h3 className="text-lg font-bold text-text">
              Question Bank Import / Export ({topicTitle})
            </h3>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-muted">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-4 pe-1 flex-1">
          {/* Format & Content Input */}
          {!preview ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => setFormat('gift')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      format === 'gift' ? 'bg-brand-600 text-white' : 'bg-surface-active text-text-muted'
                    }`}
                  >
                    GIFT Format
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('json')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      format === 'json' ? 'bg-brand-600 text-white' : 'bg-surface-active text-text-muted'
                    }`}
                  >
                    JSON Format
                  </button>
                </div>

                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => handleExport('gift')}
                    className="px-3 py-1.5 border border-border-strong rounded-lg text-xs font-semibold text-secondary hover:bg-surface-muted flex items-center gap-1 inline-flex"
                  >
                    <Download className="w-3.5 h-3.5" /> Export GIFT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('json')}
                    className="px-3 py-1.5 border border-border-strong rounded-lg text-xs font-semibold text-secondary hover:bg-surface-muted flex items-center gap-1 inline-flex"
                  >
                    <Download className="w-3.5 h-3.5" /> Export JSON
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary block mb-1">
                  Paste Raw {format.toUpperCase()} Content
                </label>
                <textarea
                  rows={8}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder={
                    format === 'gift'
                      ? '::Question Title:: What is 2 + 2? {\n  =4\n  ~3\n  ~5\n}'
                      : '[\n  {\n    "prompt": "What is 2 + 2?",\n    "type": "mcq",\n    "options": {"A": "3", "B": "4"},\n    "correct_option": "B"\n  }\n]'
                  }
                  className="w-full p-3 border border-border-strong rounded-xl text-xs font-mono bg-surface-elevated text-text"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePreview}
                  disabled={loading || !content.trim()}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50 transition"
                >
                  {loading ? 'Parsing...' : 'Parse & Preview Questions'}
                </button>
              </div>
            </div>
          ) : (
            /* Preview View */
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-surface-active rounded-xl">
                  <span className="text-xs text-text-muted block font-semibold">Total Parsed</span>
                  <span className="text-lg font-bold text-text">{preview.total_questions}</span>
                </div>
                <div className="p-3 bg-success-50 dark:bg-success-950/40 rounded-xl border border-success-200">
                  <span className="text-xs text-success-800 dark:text-success-300 block font-semibold">Valid Questions</span>
                  <span className="text-lg font-bold text-success-700 dark:text-success-400">{preview.valid_questions}</span>
                </div>
                <div className="p-3 bg-danger-50 dark:bg-danger-950/40 rounded-xl border border-danger-200">
                  <span className="text-xs text-danger-800 dark:text-danger-300 block font-semibold">Invalid Questions</span>
                  <span className="text-lg font-bold text-danger-700 dark:text-danger-400">{preview.invalid_questions}</span>
                </div>
              </div>

              <div className="space-y-2">
                {preview.questions.map(q => (
                  <div
                    key={q.index}
                    className={`p-3 rounded-lg border text-xs space-y-1 ${
                      q.status === 'valid'
                        ? 'border-tone-200 bg-surface-muted/50 dark:bg-tone-800/40'
                        : 'border-danger-300 bg-danger-50/20'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-text">
                        #{q.index} {q.prompt}
                      </span>
                      {q.status === 'valid' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-success-600 font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-danger-600 font-bold">
                          <AlertCircle className="w-3 h-3" /> Invalid
                        </span>
                      )}
                    </div>

                    {q.errors && q.errors.length > 0 && (
                      <div className="text-[11px] text-danger-600 space-y-0.5">
                        {q.errors.map((err, i) => <p key={i}>• {err}</p>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-3 border-t border-border-subtle">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="px-4 py-2 border border-tone-300 text-text-muted rounded-lg text-xs font-medium hover:bg-surface-muted"
                >
                  ← Edit Source
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={submitting || preview.valid_questions === 0}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50"
                >
                  {submitting ? 'Importing...' : `Confirm & Import (${preview.valid_questions} Questions)`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
