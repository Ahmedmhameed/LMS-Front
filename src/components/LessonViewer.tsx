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
import { SafeHtml } from './ui/SafeHtml';
import type { LMSLesson, LMSResource } from '../types';

interface NavigationData {
  current_lesson_id: number;
  previous_lesson: { id: number; title: string; module_id: number } | null;
  next_lesson: { id: number; title: string; module_id: number } | null;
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
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center my-6">
        <p className="text-red-400">{t("learningContent.lessonUnavailable")}</p>
        {courseId && (
          <Link
            to={`/courses/${courseId}`}
            className="inline-block mt-4 text-xs text-indigo-400 hover:underline"
          >
            {t("learningContent.backToContent")}
          </Link>
        )}
      </div>
    );
  }

  const isCompleted = lesson.is_completed || completeSuccess;
  const isStudent = user?.roles.includes('student');

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <Link
            to={`/courses/${courseId || lesson.module_id}`}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition"
          >
            {t("learningContent.backToCourse")}
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
              {t("learningContent.lessonType", { type: t("learningContent.lessonType_" + lesson.type, { defaultValue: lesson.type }) })}
            </span>
            {lesson.estimated_duration_minutes && (
              <span className="text-xs text-slate-400 flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
                <Clock className="w-3 h-3" />
                {t("learningContent.minutes", { minutes: lesson.estimated_duration_minutes })}
              </span>
            )}
            {isCompleted && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                {t("ui.completed")}
              </span>
            )}
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-100">{lesson.title}</h1>
        {lesson.description && (
          <p className="text-sm text-slate-400 mt-2">{lesson.description}</p>
        )}
      </div>

      {/* Main Content Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
        {/* Media Player / Video View */}
        {lesson.type === 'video' && (
          <div className="space-y-4">
            {lesson.video_url && (lesson.video_url.includes('youtube') || lesson.video_url.includes('vimeo')) ? (
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800">
                <iframe
                  src={
                    lesson.video_url.includes('youtube.com/watch?v=')
                      ? lesson.video_url.replace('watch?v=', 'embed/')
                      : lesson.video_url
                  }
                  title={lesson.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : lesson.video_url ? (
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center">
                <video controls className="w-full h-full" src={lesson.video_url}>
                  {t("learningContent.unsupportedVideo")}
                </video>
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800 text-slate-400 text-sm flex items-center justify-center gap-2">
                <Tv className="w-5 h-5 text-indigo-400" />
                {t("learningContent.videoMissing")}
              </div>
            )}
          </div>
        )}

        {/* Audio Player */}
        {lesson.type === 'audio' && lesson.video_url && (
          <div className="p-6 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center gap-3 text-slate-200 text-sm font-medium">
              <Volume2 className="w-5 h-5 text-indigo-400" />
              <span>{t("learningContent.audioPlayer")}</span>
            </div>
            <audio controls className="w-full" src={lesson.video_url}>
              {t("learningContent.unsupportedAudio")}
            </audio>
          </div>
        )}

        {/* Embed Code */}
        {lesson.embed_code && (
          <SafeHtml
            className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800"
            html={lesson.embed_code}
            allowIframe={true}
          />
        )}

        {/* Rich HTML / Text Content */}
        {lesson.content && (
          <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed border-t border-slate-800 pt-6">
            <SafeHtml html={lesson.content} />
          </div>
        )}

        {/* Attached Resources */}
        {lesson.resources && lesson.resources.length > 0 && (
          <div className="border-t border-slate-800 pt-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              {t("learningContent.lessonResources", { total: lesson.resources.length })}
            </h3>
            <div className="space-y-2">
              {lesson.resources.map((res) => (
                <div
                  key={res.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">
                      {res.type === 'file' ? '📄' : res.type === 'url' ? '🔗' : '📰'}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{res.title}</p>
                      {res.type === 'file' && (
                        <p className="text-[11px] text-slate-400">
                          {res.file_name} • {(res.file_size ? res.file_size / 1024 : 0).toFixed(1)} KB
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    {res.type === 'file' && (
                      <button
                        onClick={() => handleDownloadFile(res)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 rounded text-xs border border-emerald-500/30 font-medium transition"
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
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 rounded text-xs border border-blue-500/30 font-medium transition"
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
          <div className="border-t border-slate-800 pt-6 flex justify-end">
            <button
              onClick={() => completeMutation.mutate()}
              disabled={isCompleted || completeMutation.isPending}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition ${
                isCompleted
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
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
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-4">
        {nav?.previous_lesson ? (
          <Link
            to={`/courses/${courseId || lesson.module_id}/lessons/${nav.previous_lesson.id}`}
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 px-4 py-2 rounded-lg border border-slate-700 transition"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-400 rtl:rotate-180" />
            <span>{t("learningContent.previousLesson", { title: nav.previous_lesson.title })}</span>
          </Link>
        ) : (
          <div />
        )}

        {nav?.next_lesson ? (
          <Link
            to={`/courses/${courseId || lesson.module_id}/lessons/${nav.next_lesson.id}`}
            className="flex items-center gap-2 text-sm text-slate-300 hover:text-white bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 px-4 py-2 rounded-lg border border-indigo-500/30 transition font-medium"
          >
            <span>{t("learningContent.nextLesson", { title: nav.next_lesson.title })}</span>
            <ArrowRight className="w-4 h-4 text-indigo-400 rtl:rotate-180" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
};
