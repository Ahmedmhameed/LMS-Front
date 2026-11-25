import { formatTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useState, useEffect, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { QuestionRenderer } from '../../components/student/QuestionRenderer';
import { AssignmentFileUploader } from '../../components/AssignmentFileUploader';
import { SubmissionHistoryModal } from '../../components/SubmissionHistoryModal';
import { ArrowLeft, Send, AlertCircle, CheckCircle, History, Upload } from 'lucide-react';
import type { Question } from '../../types';
import { takeAssignmentKey } from '../../api/queryKeys';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { SignalDot } from '../../components/ui/SignalDot';

interface QuestionWithAnswer extends Question {
  answer?: {
    answer_text: string | null;
    selected_option: string | null;
  };
}

export function TakeAssignment() {
  const { t } = useTranslation();
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const assignmentIdNum = Number(assignmentId);
  const navigate = useNavigate();
  const { token } = useAuth();
  const [answers, setAnswers] = useState<Record<number, { answer_text: string | null; selected_option: string | null }>>({});
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState<number | undefined>(undefined);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const activeAssignmentId = useRef<number | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const answersRef = useRef(answers);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const createMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await callApi('POST', `/assignments/${id}/submissions`, { token });
      if (res.error || !res.data) {
        throw new Error(res.error || 'Failed to initialize exam session.');
      }
      return res;
    },
    onSuccess: (result, variables) => {
      if (variables !== activeAssignmentId.current) return;
      const data = result.data as Record<string, unknown> | null;
      if (data?.id) {
        setSubmissionId(data.id as number);
        setCreateError(null);

        if (Array.isArray(data.answers)) {
          const initialAnswers: Record<number, { answer_text: string | null; selected_option: string | null }> = {};
          (data.answers as Array<{ question_id?: number; answer_text?: string | null; selected_option?: string | null }>).forEach(ans => {
            if (ans.question_id) {
              initialAnswers[ans.question_id] = {
                answer_text: ans.answer_text ?? null,
                selected_option: ans.selected_option ?? null,
              };
            }
          });
          setAnswers(prev => ({ ...initialAnswers, ...prev }));
        }
      } else {
        setCreateError('Invalid submission data received from server.');
      }
    },
    onError: (err: Error) => {
      setCreateError(err.message);
    },
  });

  useEffect(() => {
    if (!assignmentIdNum || Number.isNaN(assignmentIdNum)) return;
    activeAssignmentId.current = assignmentIdNum;
    createMutation.mutate(assignmentIdNum);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentIdNum]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const { data: assignmentData, isLoading: assignmentLoading, error: assignmentQueryError } = useQuery({
    queryKey: takeAssignmentKey(assignmentIdNum),
    queryFn: async () => {
      const res = await callApi('GET', `/assignments/${assignmentId}`, { token });
      if (res.error || !res.data) {
        throw new Error(res.error || 'Failed to load assignment details.');
      }
      return res;
    },
    enabled: !!assignmentId && !Number.isNaN(assignmentIdNum),
  });

  const saveMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await callApi('PUT', `/submissions/${submissionId}/answers`, {
        token,
        body,
      });
      if (res.error) {
        throw new Error(res.error);
      }
      return res;
    },
    onSuccess: () => {
      setSaveStatus('saved');
      setLastSavedTimestamp(formatTime(new Date(), { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setTimeout(() => setSaveStatus('idle'), 2500);
    },
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await callApi('POST', `/submissions/${submissionId}/submit`, {
        token,
      });
      if (res.error) {
        throw new Error(res.error);
      }
      return res;
    },
    onSuccess: () => {
      navigate(`/submissions/${submissionId}/results`);
    },
  });

  const handleAnswerChange = (questionId: number, answer: { answer_text: string | null; selected_option: string | null }) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    setError(null);
    setSaveStatus('saving');

    if (submissionId) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        const answersArray = Object.entries(answersRef.current).map(([qid, ans]) => ({
          question_id: Number(qid),
          answer_text: (ans as Record<string, string | null>).answer_text ?? null,
          selected_option: (ans as Record<string, string | null>).selected_option ?? null,
        }));

        saveMutation.mutate({ answers: answersArray }, {
          onError: (err: Error) => {
            setSaveStatus('idle');
            if (err.message.includes('429')) {
              setError(t("ui.autosaveRateLimitedPleasePauseBrieflyBefore"));
            }
          },
        });
      }, 800);
    }
  };

  const handleSubmit = async () => {
    if (!submissionId) return;
    setIsSubmitting(true);
    setError(null);

    // Flush any pending debounced autosave immediately before submitting
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
      const answersArray = Object.entries(answersRef.current).map(([qid, ans]) => ({
        question_id: Number(qid),
        answer_text: (ans as Record<string, string | null>).answer_text ?? null,
        selected_option: (ans as Record<string, string | null>).selected_option ?? null,
      }));
      try {
        await saveMutation.mutateAsync({ answers: answersArray });
      } catch {
        // Continue submission attempt
      }
    }

    if (uploadedFiles.length > 0) {
      const formData = new FormData();
      uploadedFiles.forEach(file => formData.append('files[]', file));
      const attemptRes = await callApi('POST', `/assignments/${assignmentIdNum}/attempts`, {
        token,
        body: formData,
      });

      if (attemptRes.error || !attemptRes.data) {
        setError(attemptRes.error || t("ui.failedToUploadFileAttachments"));
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const result = await submitMutation.mutateAsync();
      if (result.error) {
        if (result.status === 429) {
          setError(t("ui.submissionRateLimitedPleaseTryAgainIn"));
        } else {
          setError(result.error);
        }
        setIsSubmitting(false);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("ui.submissionFailedPleaseCheckNetworkConnectivity"));
      setIsSubmitting(false);
    }
  };


  if (createMutation.isPending || assignmentLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-3">
        <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono text-muted">{t("ui.initializingExamSession")}</span>
      </div>
    );
  }

  const assignment = assignmentData?.data as Record<string, unknown> | undefined;
  const rawQuestions = assignment?.questions;
  const questions = Array.isArray(rawQuestions) ? (rawQuestions as QuestionWithAnswer[]) : [];
  const answeredCount = Object.values(answers).filter(a => a?.answer_text || a?.selected_option).length;

  if (!assignment || !submissionId || createError || assignmentQueryError) {
    const displayErr = createError || (assignmentQueryError as Error | undefined)?.message || 'Failed to initialize exam session.';
    return (
      <div className="max-w-xl mx-auto font-sans pt-8">
        <Panel variant="bordered" className="p-8 text-center space-y-4">
          <p className="text-red-600 dark:text-red-400 font-mono text-xs font-semibold">
            {displayErr}
          </p>
          <Button variant="outline" size="sm" onClick={() => navigate('/assignments')}>
            <ArrowLeft className="w-3.5 h-3.5 me-1 rtl:rotate-180" /> {" " + t("ui.exitExam")}
          </Button>
        </Panel>
      </div>
    );
  }

  return (
    <div className="max-w-[680px] mx-auto space-y-6 font-sans">
      {/* Focus Exam Header */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => navigate(-1)}
            className="text-xs font-mono text-[var(--graphite-600)] dark:text-[var(--graphite-400)] hover:text-[var(--graphite-900)] dark:hover:text-[var(--graphite-100)] flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            {t("ui.exitFocusView")}
          </button>
          
          {/* Precise Mono Autosave Timestamp */}
          <div className="text-xs font-mono text-[var(--graphite-500)] flex items-center gap-1.5">
            {saveStatus === 'saving' && (
              <span className="text-[var(--signal-teal)] flex items-center gap-1">
                <SignalDot status="unconfirmed" size="sm" pulse /> {" " + t("ui.autosaving")}
              </span>
            )}
            {saveStatus === 'saved' && (
              <span className="text-[var(--confirmed-green)] flex items-center gap-1 font-semibold">
                <CheckCircle className="w-3.5 h-3.5" /> {" " + t("ui.saved") + " "}{lastSavedTimestamp ? `@ ${lastSavedTimestamp}` : ''}
              </span>
            )}
            {saveStatus === 'idle' && lastSavedTimestamp && (
              <span className="text-[var(--graphite-400)]">
                {t("ui.lastSaved") + " "}{lastSavedTimestamp}
              </span>
            )}
          </div>
        </div>

        <h1 className="text-2xl font-display font-bold text-[var(--graphite-900)] dark:text-[var(--graphite-100)] tracking-tight">
          {assignment.title as string}
        </h1>
        {typeof assignment.description === 'string' && assignment.description && (
          <p className="text-xs font-sans text-[var(--graphite-600)] dark:text-[var(--graphite-400)] mt-1.5 leading-relaxed">
            {assignment.description}
          </p>
        )}

        {/* Question Counter Progress Strip */}
        <div className="mt-4 flex items-center justify-between bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded px-3 py-1.5 text-xs font-mono">
          <span className="text-[var(--graphite-600)] dark:text-[var(--graphite-400)]">
            {t("ui.progress") + " "}<strong className="text-[var(--graphite-900)] dark:text-[var(--graphite-100)]">{answeredCount}</strong> / {questions.length} {" " + t("ui.completed")}
          </span>
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
          >
            <History className="w-3.5 h-3.5" /> {" " + t("ui.viewAttemptHistory")}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-[var(--alert-red)]/10 border border-[var(--alert-red)]/30 text-[var(--alert-red)] px-3.5 py-2.5 rounded text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* File Attachments Upload Section */}
      <Panel variant="bordered" className="p-5 space-y-3">
        <h3 className="font-bold text-sm text-[var(--graphite-900)] dark:text-[var(--graphite-100)] flex items-center gap-2">
          <Upload className="w-4 h-4 text-indigo-600" /> {" " + t("ui.fileAttachmentsWorkSubmission")}
        </h3>
        <AssignmentFileUploader
          files={uploadedFiles}
          onChange={setUploadedFiles}
          maxFiles={(assignment.max_files_count as number) || 5}
          maxSizeMb={(assignment.max_file_size_mb as number) || 20}
        />
      </Panel>

      {/* Questions Stack */}
      <div className="space-y-5">
        {questions.map((question, idx) => (
          <Panel key={question.id} variant="bordered" className="p-5 relative">
            <div className="flex items-center justify-between mb-3 border-b border-[var(--border-subtle)] pb-2">
              <span className="text-xs font-mono font-bold text-[var(--graphite-700)] dark:text-[var(--graphite-300)]">
                {t("ui.question") + " "}{idx + 1} {" " + t("ui.of") + " "}{questions.length}
              </span>
              <span className="text-[10px] font-mono text-[var(--graphite-500)] uppercase">
                {question.points} {question.points === 1 ? t("ui.point") : t("ui.points")}
              </span>
            </div>
            <QuestionRenderer
              question={question}
              answer={answers[question.id]}
              onChange={(answer) => handleAnswerChange(question.id, answer)}
            />
          </Panel>
        ))}
      </div>

      {/* Submission Action Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
        <p className="text-[11px] text-[var(--graphite-500)] font-mono">
          {t("ui.singleSessionAutoCalibrationActive")}
        </p>
        <Button
          onClick={handleSubmit}
          isLoading={isSubmitting || submitMutation.isPending}
          variant="primary"
          size="md"
        >
          <Send className="w-3.5 h-3.5" />
          {t("ui.finalizeSubmitExam")}
        </Button>
      </div>
      {showHistoryModal && (
        <SubmissionHistoryModal
          submissionId={submissionId}
          onClose={() => setShowHistoryModal(false)}
        />
      )}
    </div>
  );
}
