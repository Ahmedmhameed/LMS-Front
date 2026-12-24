import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { LMSModule, LMSLesson, LMSResource } from '../types';
import { callApi, fetchApiDownload } from '../api/client';
import { SafeHtml } from './ui/SafeHtml';
import { AddModuleDialog } from './module-section/AddModuleDialog';
import { AddLessonDialog } from './module-section/AddLessonDialog';
import { AddResourceDialog } from './module-section/AddResourceDialog';
import { toast } from 'sonner';
import { useConfirm } from '../hooks/useConfirm';
import {
  BookOpen,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  Eye,
  EyeOff,
  Video,
  Volume2,
  FileText,
  Code,
  Link as LinkIcon,
} from 'lucide-react';

interface Props {
  courseId: number;
  modules: LMSModule[];
  isTeacher: boolean;
  token: string | null;
  onRefresh: () => void;
}

export const ModuleSectionTree: React.FC<Props> = ({
  courseId,
  modules,
  isTeacher,
  token,
  onRefresh,
}) => {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({});

  const [showAddModule, setShowAddModule] = useState(false);
  const [activeLessonModuleId, setActiveLessonModuleId] = useState<number | null>(null);
  const [activeResourceModuleId, setActiveResourceModuleId] = useState<number | null>(null);
  const [activeResourceLessonId, setActiveResourceLessonId] = useState<number | null>(null);
  const [selectedPage, setSelectedPage] = useState<LMSResource | null>(null);

  const toggleModule = (id: number) => {
    setExpandedModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };



  const handleToggleLessonPublish = async (lesson: LMSLesson) => {
    const action = lesson.status === 'published' ? 'unpublish' : 'publish';
    await callApi('POST', `/lessons/${lesson.id}/${action}`, { token });
    onRefresh();
  };

  const handleDeleteModule = async (moduleId: number) => {
    const ok = await confirm({
      title: 'Delete Module',
      message: 'Delete this module and all contained lessons & resources?',
      confirmLabel: 'Delete',
      danger: true
    });
    if (!ok) return;
    await callApi('DELETE', `/modules/${moduleId}`, { token });
    onRefresh();
  };

  const handleDeleteLesson = async (lessonId: number) => {
    const ok = await confirm({
      title: 'Delete Lesson',
      message: 'Delete this lesson?',
      confirmLabel: 'Delete',
      danger: true
    });
    if (!ok) return;
    await callApi('DELETE', `/lessons/${lessonId}`, { token });
    onRefresh();
  };

  const handleDeleteResource = async (resourceId: number) => {
    const ok = await confirm({
      title: 'Delete Resource',
      message: 'Delete this resource?',
      confirmLabel: 'Delete',
      danger: true
    });
    if (!ok) return;
    await callApi('DELETE', `/resources/${resourceId}`, { token });
    onRefresh();
  };

  const handleMoveModule = async (index: number, direction: 'up' | 'down') => {
    const newModules = [...modules];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newModules.length) return;

    const temp = newModules[index];
    newModules[index] = newModules[targetIndex];
    newModules[targetIndex] = temp;

    const module_ids = newModules.map((m) => m.id);
    await callApi('POST', `/courses/${courseId}/modules/reorder`, {
      token,
      body: { module_ids },
    });
    onRefresh();
  };

  const handleMoveLesson = async (module: LMSModule, index: number, direction: 'up' | 'down') => {
    const lessons = module.lessons || [];
    const newLessons = [...lessons];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newLessons.length) return;

    const temp = newLessons[index];
    newLessons[index] = newLessons[targetIndex];
    newLessons[targetIndex] = temp;

    const lesson_ids = newLessons.map((l) => l.id);
    await callApi('POST', `/modules/${module.id}/lessons/reorder`, {
      token,
      body: { lesson_ids },
    });
    onRefresh();
  };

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

  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4 text-action-link" />;
      case 'audio':
        return <Volume2 className="w-4 h-4 text-brand-400" />;
      case 'document':
        return <FileText className="w-4 h-4 text-success-400" />;
      case 'embed':
        return <Code className="w-4 h-4 text-warning-400" />;
      case 'link':
        return <LinkIcon className="w-4 h-4 text-action-link" />;
      default:
        return <BookOpen className="w-4 h-4 text-text-muted" />;
    }
  };

  return (
    <div className="space-y-4 my-6">
      <div className="flex flex-wrap justify-between items-center gap-2 bg-surface p-4 rounded-xl border border-border shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-text dark:text-white flex flex-wrap items-center gap-2">
            📚 {t("learningContent.courseCurriculum")}
          </h3>
          <p className="text-xs text-muted">{t("learningContent.curriculumDescription")}</p>
        </div>
        {isTeacher && (
          <button
            onClick={() => setShowAddModule(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-sm font-medium transition shadow-sm"
          >
            <Plus className="w-4 h-4" />{t("learningContent.addModule")}
          </button>
        )}
      </div>

      {modules.length === 0 ? (
        <div className="p-8 text-center bg-surface dark:bg-surface/40 rounded-xl border border-dashed border-border dark:border-border text-muted text-sm">
          {t("learningContent.noModules")}
        </div>
      ) : (
        <div className="space-y-4">
          {modules.map((mod, modIdx) => {
            const isExpanded = expandedModules[mod.id] ?? true;
            const lessons = mod.lessons || [];
            const resources = mod.resources || [];

            return (
              <div key={mod.id} className="bg-surface border border-border rounded-xl shadow-sm dark:shadow-md">
                {/* Module Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-4 bg-surface dark:bg-surface hover:bg-surface-active/30 dark:hover:bg-surface-active/30 transition">
                  <button
                    onClick={() => toggleModule(mod.id)}
                    aria-expanded={expandedModules[mod.id] ? "true" : "false"}
                    className="flex items-center gap-3 text-start font-semibold text-tone-800 hover:text-action-link dark:text-text dark:hover:text-white"
                  >
                    <span>{isExpanded ? <ChevronDown className="w-5 h-5 text-action-link" /> : <ChevronRight className="w-5 h-5 text-text-muted rtl:rotate-180" />}</span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-text">{mod.title}</span>
                        {mod.status === 'draft' && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-warning-100 dark:bg-warning-500/10 text-warning-700 dark:text-warning-400 border border-warning-200 dark:border-warning-500/20 uppercase font-semibold">
                            {t("ui.draft")}
                          </span>
                        )}
                      </div>
                      {mod.description && (
                        <p className="text-xs text-muted font-normal mt-0.5">{mod.description}</p>
                      )}
                    </div>
                  </button>

                  {isTeacher && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleMoveModule(modIdx, 'up')}
                        disabled={modIdx === 0}
                        aria-label="Move module up"
                        className="p-1 text-text-muted hover:text-white disabled:opacity-30"
                        title="Move Up"
                      >
                        <ArrowUp className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        onClick={() => handleMoveModule(modIdx, 'down')}
                        disabled={modIdx === modules.length - 1}
                        aria-label="Move module down"
                        className="p-1 text-text-muted hover:text-white disabled:opacity-30"
                        title="Move Down"
                      >
                        <ArrowDown className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        onClick={() => setActiveLessonModuleId(mod.id)}
                        className="text-xs px-2.5 py-1 bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 rounded border border-brand-500/30 font-medium"
                      >
                        {t("learningContent.addLesson")}
                      </button>
                      <button
                        onClick={() => {
                          setActiveResourceModuleId(mod.id);
                          setActiveResourceLessonId(null);
                        }}
                        className="text-xs px-2.5 py-1 bg-surface hover:bg-surface-elevated text-text-secondary dark:bg-surface dark:hover:bg-surface-elevated dark:text-text-secondary rounded border border-border-strong"
                      >
                        {t("learningContent.addResource")}
                      </button>
                      <button
                        onClick={() => handleDeleteModule(mod.id)}
                        aria-label="Delete module"
                        className="text-xs p-1 text-danger-400 hover:bg-danger-500/10 rounded"
                        title="Delete Module"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Lessons & Resources Container */}
                {isExpanded && (
                  <div className="p-4 border-t border-border bg-surface dark:bg-surface/40 space-y-3">
                    {lessons.length === 0 && resources.length === 0 ? (
                      <p className="text-xs text-text-muted italic py-2">{t("learningContent.noModuleContent")}</p>
                    ) : (
                      <>
                        {/* Lessons List */}
                        {lessons.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                              📖 {t("learningContent.moduleLessons", { total: lessons.length })}
                            </h4>
                            {lessons.map((lesson, lessonIdx) => (
                              <div
                                key={lesson.id}
                                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-surface dark:bg-surface border border-border/80 hover:border-border dark:hover:border-border transition"
                              >
                                <div className="flex items-center gap-3">
                                  {getLessonIcon(lesson.type)}
                                  <div>
                                    <Link
                                      to={`/courses/${courseId}/lessons/${lesson.id}`}
                                      className="text-sm font-semibold text-text hover:text-action-link dark:hover:text-action-link flex items-center gap-2"
                                    >
                                      {lesson.title}
                                      {lesson.is_completed && (
                                        <CheckCircle className="w-3.5 h-3.5 text-success-400" />
                                      )}
                                    </Link>
                                    <div className="flex items-center gap-3 text-[11px] text-text-muted mt-0.5">
                                      <span className="capitalize">{t("learningContent.lessonType_" + lesson.type, { defaultValue: lesson.type })}</span>
                                      {lesson.estimated_duration_minutes && (
                                        <span>• {t("learningContent.minutes", { minutes: lesson.estimated_duration_minutes })}</span>
                                      )}
                                      {lesson.status === 'draft' && (
                                        <span className="text-warning-600 dark:text-warning-400 font-medium">{t("learningContent.hiddenDraft")}</span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  <Link
                                    to={`/courses/${courseId}/lessons/${lesson.id}`}
                                    className="px-2.5 py-1 bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 rounded text-xs border border-brand-500/30 font-medium"
                                  >
                                    {t("learningContent.openLesson")}
                                  </Link>

                                  {isTeacher && (
                                    <>
                                      <button
                                        onClick={() => handleMoveLesson(mod, lessonIdx, 'up')}
                                        disabled={lessonIdx === 0}
                                        aria-label="Move lesson up"
                                        className="p-1 text-text-muted hover:text-white disabled:opacity-30"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                                      </button>
                                      <button
                                        onClick={() => handleMoveLesson(mod, lessonIdx, 'down')}
                                        disabled={lessonIdx === lessons.length - 1}
                                        aria-label="Move lesson down"
                                        className="p-1 text-text-muted hover:text-white disabled:opacity-30"
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                      </button>
                                      <button
                                        onClick={() => handleToggleLessonPublish(lesson)}
                                        aria-label={lesson.status === 'published' ? 'Unpublish lesson' : 'Publish lesson'}
                                        className="p-1 text-text-muted hover:text-white"
                                        title={lesson.status === 'published' ? 'Unpublish Lesson' : 'Publish Lesson'}
                                      >
                                        {lesson.status === 'published' ? <Eye className="w-4 h-4 text-success-400" /> : <EyeOff className="w-4 h-4 text-warning-400" />}
                                      </button>
                                      <button
                                        onClick={() => handleDeleteLesson(lesson.id)}
                                        aria-label="Delete lesson"
                                        className="p-1 text-danger-400 hover:text-danger-300"
                                        title="Delete Lesson"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Module-level Resources List */}
                        {resources.length > 0 && (
                          <div className="space-y-2 border-t border-border/60 pt-3">
                            <h4 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                              📎 {t("learningContent.moduleResources", { total: resources.length })}
                            </h4>
                            {resources.map((res) => (
                              <div
                                key={res.id}
                                className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-surface dark:bg-surface/60 border border-border/60 hover:border-border dark:hover:border-border transition"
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

                                <div className="flex flex-wrap items-center gap-2">
                                  {res.type === 'file' && (
                                    <button
                                      onClick={() => handleDownloadFile(res)}
                                      className="flex items-center gap-1 px-2.5 py-1 bg-success-600/20 hover:bg-success-600/30 text-success-300 rounded text-xs border border-success-500/30"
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
                                      className="flex items-center gap-1 px-2.5 py-1 bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 rounded text-xs border border-brand-500/30"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                      {t("learningContent.openLink")}
                                    </a>
                                  )}
                                  {res.type === 'page' && (
                                    <button
                                      onClick={() => setSelectedPage(res)}
                                      className="px-2.5 py-1 bg-brand-600/20 hover:bg-brand-600/30 text-brand-300 rounded text-xs border border-brand-500/30"
                                    >
                                      {t("learningContent.readPage")}
                                    </button>
                                  )}
                                  {isTeacher && (
                                    <button
                                      onClick={() => handleDeleteResource(res.id)}
                                      aria-label="Delete resource"
                                      className="text-xs text-danger-400 hover:text-danger-300 px-1.5"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <AddModuleDialog
        open={showAddModule}
        onOpenChange={setShowAddModule}
        courseId={courseId}
        token={token}
        onSuccess={onRefresh}
      />

      <AddLessonDialog
        moduleId={activeLessonModuleId}
        onOpenChange={(open) => !open && setActiveLessonModuleId(null)}
        token={token}
        onSuccess={onRefresh}
      />

      <AddResourceDialog
        moduleId={activeResourceModuleId}
        lessonId={activeResourceLessonId}
        onOpenChange={(open) => {
          if (!open) {
            setActiveResourceModuleId(null);
            setActiveResourceLessonId(null);
          }
        }}
        token={token}
        onSuccess={onRefresh}
      />

      {/* Page Content Reader Modal */}
      {selectedPage && (
        <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border p-6 rounded-2xl max-w-2xl w-full space-y-4 max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="text-lg font-bold text-text">📰 {selectedPage.title}</h3>
              <button
                onClick={() => setSelectedPage(null)}
                className="text-text-muted hover:text-tone-800 dark:text-muted dark:hover:text-text text-sm"
              >
                {t("learningContent.closePage")}
              </button>
            </div>
            <SafeHtml
              className="prose prose-invert text-text-secondary text-sm overflow-y-auto pe-2 flex-1"
              html={selectedPage.content_html || '<p>No content.</p>'}
            />
          </div>
        </div>
      )}
    </div>
  );
};
