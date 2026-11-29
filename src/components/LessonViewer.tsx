import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { callApi, fetchApiDownload } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import {
  CheckCircle,
  FileText,
  Clock,
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  Volume2,
  Tv,
  Check,
} from 'lucide-react';
import { parseEmbedUrl } from '../lib/embeds';
import { SafeHtml } from './ui/SafeHtml';
import type { LMSLesson, LMSResource } from '../types';

interface NavigationData {
  current_lesson_id: number;
  previous_lesson: { id: number; title: string; module_id: number } | null;
  next_lesson: { id: number; title: string; module_id: number } | null;
}

function firstIframeSrc(html?: string | null): string | null {
  if (!html) return null;
  const template = document.createElement('template');
  template.innerHTML = html;
  const iframe = template.content.querySelector('iframe');
  return iframe ? (iframe.getAttribute('src') ?? '') : null;
}

function LessonEmbed({ input, title }: { input: string; title: string }) {
  const { t } = useTranslation();
  const embed = parseEmbedUrl(input);

  if (!embed) {
    return <p className="p-8 text-center text-muted text-sm">{t("learningContent.unsupportedEmbed")}</p>;
  }

  return (
    <div className="aspect-video w-full rounded-xl overflow-hidden bg-surface-deep border border-border">
      <iframe
        src={embed.src}
        title={title}
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
        referrerPolicy="strict-origin-when-cross-origin"
        loading="lazy"
        allow="accelerometer; encrypted-media; picture-in-picture"
      />
    </div>
  );
}

export const LessonViewer: React.FC = () => {
  const { t } = useTranslation();
  const { lessonId, courseId } = useParams<{ lessonId: string; courseId: string }>();
  const lessonIdNum = Number(lessonId);
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const [completeSuccess, setCompleteSuccess] = useState(false);

  const { data: lessonData, isLoading, error } = useQuery({
    queryKey: ['lesson', lessonIdNum],
    queryFn: () => callApi('GET', `/lessons/${lessonId}`, { token }),
    enabled: !!lessonId,
  });

  const { data: navData } = useQuery({
    queryKey: ['lesson-nav', lessonIdNum],
    queryFn: () => callApi('GET', `/lessons/${lessonId}/navigation`, { token }),
    enabled: !!lessonId,
  });

  const completeMutation = useMutation({
    mutationFn: () => callApi('POST', `/lessons/${lessonId}/complete`, { token }),
    onSuccess: (res) => {
      if (!res.error) {
        setCompleteSuccess(true);
        queryClient.invalidateQueries({ queryKey: ['lesson', lessonIdNum] });
        if (courseId) {
          queryClient.invalidateQueries({ queryKey: ['student', 'course', Number(courseId), 'modules'] });
        }
      }
    },
  });

  const lesson = lessonData?.data as LMSLesson | undefined;
  const nav = navData?.data as NavigationData | undefined;

  const handleDownloadFile = async (res: LMSResource) => {
    if (!res.download_url) return;
    try {
      const response = await fetchApiDownload(`/resources/${res.id}/download`, token);
      if (!response.ok) throw new Error(t("learningContent.downloadFailed"));
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.file_name || 'download';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err: unknown) {
      toast.error((err as Error).message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="bg-surface border border-border rounded-xl p-8 text-center my-6">
        <p className="text-danger-400">{t("learningContent.lessonUnavailable")}</p>
        {courseId && (
          <Link
            to={`/courses/${courseId}`}
            className="inline-block mt-4 text-xs text-action-link hover:underline"
          >
            {t("learningContent.backToContent")}
          </Link>
        )}
      </div>
    );
  }

  const isCompleted = lesson.is_completed || completeSuccess;
  const isStudent = user?.roles.includes('student');
  const legacyEmbed = firstIframeSrc(lesson.embed_code) ?? firstIframeSrc(lesson.content) ?? lesson.embed_code;

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      {/* Header */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <Link
            to={`/courses/${courseId || lesson.module_id}`}
            className="text-xs text-muted hover:text-text flex items-center gap-1 transition"
          >
            {t("learningContent.backToCourse")}
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-500/10 text-action-link border border-brand-500/20 uppercase">
              {t("learningContent.lessonType", { type: t("learningContent.lessonType_" + lesson.type, { defaultValue: lesson.type }) })}
            </span>
            {lesson.estimated_duration_minutes && (
              <span className="text-xs text-muted flex items-center gap-1 bg-surface-elevated px-2.5 py-1 rounded-full border border-border-strong">
                <Clock className="w-3 h-3" />
                {t("learningContent.minutes", { minutes: lesson.estimated_duration_minutes })}
              </span>
            )}
            {isCompleted && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-success-500/10 text-success-400 border border-success-500/20 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                {t("ui.completed")}
              </span>
            )}
          </div>
        </div>

        <h1 className="text-2xl font-bold text-text">{lesson.title}</h1>
        {lesson.description && (
          <p className="text-sm text-muted mt-2">{lesson.description}</p>
        )}
      </div>

      {/* Main Content Area */}
      <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
        {/* Media Player / Video View */}
        {lesson.type === 'video' && (
          <div className="space-y-4">
            {lesson.video_url ? (
              <LessonEmbed input={lesson.video_url} title={lesson.title} />
            ) : !legacyEmbed && (
              <div className="p-8 text-center bg-surface-deep/60 rounded-xl border border-border text-muted text-sm flex items-center justify-center gap-2">
                <Tv className="w-5 h-5 text-action-link" />
                {t("learningContent.videoMissing")}
              </div>
            )}
          </div>
        )}

        {/* Audio Player */}
        {lesson.type === 'audio' && lesson.video_url && (
          <div className="p-6 bg-surface-deep/80 rounded-xl border border-border space-y-3">
            <div className="flex items-center gap-3 text-text text-sm font-medium">
              <Volume2 className="w-5 h-5 text-action-link" />
              <span>{t("learningContent.audioPlayer")}</span>
            </div>
            <audio controls className="w-full" src={lesson.video_url}>
              {t("learningContent.unsupportedAudio")}
            </audio>
          </div>
        )}

        {/* Embed Code */}
        {legacyEmbed != null && (lesson.type !== 'video' || !lesson.video_url) && (
          <LessonEmbed input={legacyEmbed} title={lesson.title} />
        )}

        {/* Rich HTML / Text Content */}
        {lesson.content && (
          <div className="prose dark:prose-invert max-w-none text-text-secondary text-sm leading-relaxed border-t border-border pt-6">
            <SafeHtml html={lesson.content} />
          </div>
        )}

        {/* Attached Resources */}
        {lesson.resources && lesson.resources.length > 0 && (
          <div className="border-t border-border pt-6 space-y-3">
            <h3 className="text-sm font-bold text-text flex items-center gap-2">
              <FileText className="w-4 h-4 text-action-link" />
              {t("learningContent.lessonResources", { total: lesson.resources.length })}
            </h3>
            <div className="space-y-2">
              {lesson.resources.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-surface-deep/60 border border-border hover:border-border-strong transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">
                      {res.type === 'file' ? '📄' : res.type === 'url' ? '🔗' : '📰'}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-text">{res.title}</p>
                      {res.type === 'file' && (
                        <p className="text-[11px] text-muted">
                          {res.file_name} • {(res.file_size ? res.file_size / 1024 : 0).toFixed(1)} KB
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    {res.type === 'file' && (
                      <button
                        onClick={() => handleDownloadFile(res)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-success-600/20 hover:bg-success-600/30 text-success-300 rounded text-xs border border-success-500/30 font-medium transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t("learningContent.download")}
                      </button>
                    )}
                    {res.type === 'url' && res.external_url && (
                      <a
                        href={res.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 rounded text-xs border border-brand-500/30 font-medium transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {t("learningContent.externalLink")}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completion Action Button */}
        {isStudent && (
          <div className="border-t border-border pt-6 flex justify-end">
            <button
              onClick={() => completeMutation.mutate()}
              disabled={isCompleted || completeMutation.isPending}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition ${
                isCompleted
                  ? 'bg-success-500/20 text-success-300 border border-success-500/30 cursor-default'
                  : 'bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20'
              }`}
            >
              {isCompleted ? (
                <>
                  <Check className="w-4 h-4" />
                  {t("ui.completed")}
                </>
              ) : completeMutation.isPending ? (
                t("ui.saving")
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  {t("learningContent.markComplete")}
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Sequence Navigation Bar */}
      <div className="flex items-center justify-between bg-surface border border-border rounded-xl p-4">
        {nav?.previous_lesson ? (
          <Link
            to={`/courses/${courseId || lesson.module_id}/lessons/${nav.previous_lesson.id}`}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-text bg-surface-elevated hover:bg-surface-hover px-4 py-2 rounded-lg border border-border-strong transition"
          >
            <ArrowLeft className="w-4 h-4 text-action-link rtl:rotate-180" />
            <span>{t("learningContent.previousLesson", { title: nav.previous_lesson.title })}</span>
          </Link>
        ) : (
          <div />
        )}

        {nav?.next_lesson ? (
          <Link
            to={`/courses/${courseId || lesson.module_id}/lessons/${nav.next_lesson.id}`}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-text bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 px-4 py-2 rounded-lg border border-brand-500/30 transition font-medium"
          >
            <span>{t("learningContent.nextLesson", { title: nav.next_lesson.title })}</span>
            <ArrowRight className="w-4 h-4 text-action-link rtl:rotate-180" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
};
