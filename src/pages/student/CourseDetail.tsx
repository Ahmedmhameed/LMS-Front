import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, ClipboardList, Users, Megaphone, MessageSquare, FolderTree } from 'lucide-react';
import { studentCourseKey, courseAssignmentsKey } from '../../api/queryKeys';
import { ModuleSectionTree } from '../../components/ModuleSectionTree';
import { AnnouncementList } from '../../components/AnnouncementList';
import { ForumList } from '../../components/forums/ForumList';
import type { LMSModule } from '../../types';

interface Course {
  id: number;
  name: string;
  description: string;
  ai_grading_mode: string;
  teacher_id: number;
  students_count: number;
  topics_count: number;
  assignments_count: number;
  created_at: string;
  updated_at: string;
}

export function CourseDetail() {
  const { t } = useTranslation();
  const { courseId } = useParams<{ courseId: string }>();
  const courseIdNum = Number(courseId);
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<'modules' | 'announcements' | 'forums'>('modules');

  const { data, isLoading, error } = useQuery({
    queryKey: studentCourseKey(courseIdNum),
    queryFn: () => callApi('GET', `/courses/${courseId}`, { token }),
    enabled: !!courseId,
  });

  const { data: assignmentsData } = useQuery({
    queryKey: courseAssignmentsKey(courseIdNum),
    queryFn: () => callApi('GET', `/courses/${courseId}/assignments`, { token }),
    enabled: !!courseId && !!data,
  });

  const { data: modulesData, refetch: refetchModules } = useQuery({
    queryKey: ['student', 'course', courseIdNum, 'modules'],
    queryFn: () => callApi('GET', `/courses/${courseId}/modules`, { token }),
    enabled: !!courseId && !!data,
  });

  const course = data?.data as Course | undefined;
  const assignments = (assignmentsData?.data ?? []) as Array<Record<string, unknown>>;
  const modules = (modulesData?.data ?? []) as LMSModule[];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="bg-surface border border-border rounded-xl p-8 text-center shadow-sm">
        <p className="text-danger-600 dark:text-danger-400">{t("ui.courseNotFoundOrYouDonT")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-surface-elevated border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-text">{course.name}</h2>
            <p className="text-text-muted dark:text-muted mt-1">{course.description}</p>
          </div>
          <span className="text-xs font-medium px-2 py-1 rounded bg-surface-muted dark:bg-surface-active text-secondary border border-border shrink-0">
            {course.ai_grading_mode === 'review_required' ? t("ui.reviewRequired") : t("ui.autoRelease")}
          </span>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-6 text-sm text-text-muted dark:text-muted">
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {course.students_count} {" " + t("ui.students2")}
            </span>
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              {course.topics_count} {" " + t("ui.topics")}
            </span>
            <span className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              {course.assignments_count} {" " + t("ui.assignments2")}
            </span>
          </div>

          <Link
            to={`/courses/${courseId}/gradebook`}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold transition"
          >
            {t("ui.viewMyGradebook")}
          </Link>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-border space-x-4">
        <button
          onClick={() => setActiveTab('modules')}
          className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition ${
            activeTab === 'modules'
              ? 'border-brand-600 dark:border-brand-500 text-action-link dark:text-action-link bg-surface-active'
              : 'border-transparent text-muted hover:text-tone-800 dark:hover:text-tone-200'
          }`}
        >
          <FolderTree className="w-4 h-4" />
          {t("ui.courseContentModules")}
        </button>

        <button
          onClick={() => setActiveTab('announcements')}
          className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition ${
            activeTab === 'announcements'
              ? 'border-brand-600 dark:border-brand-500 text-action-link dark:text-action-link bg-surface-active'
              : 'border-transparent text-muted hover:text-tone-800 dark:hover:text-tone-200'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          {t("ui.announcements")}
        </button>

        <button
          onClick={() => setActiveTab('forums')}
          className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition ${
            activeTab === 'forums'
              ? 'border-brand-600 dark:border-brand-500 text-action-link dark:text-action-link bg-surface-active'
              : 'border-transparent text-muted hover:text-tone-800 dark:hover:text-tone-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          {t("ui.forumsDiscussions")}
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'modules' && (
        <>
          <ModuleSectionTree
            courseId={courseIdNum}
            modules={modules}
            isTeacher={false}
            token={token}
            onRefresh={refetchModules}
          />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text border-b border-border pb-2">
              {t("ui.assignments")}
            </h3>
            {assignments.length === 0 ? (
              <div className="bg-surface-elevated border border-border rounded-xl p-6 text-center shadow-sm">
                <p className="text-muted">{t("ui.noAssignmentsYet")}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assignments.map((assignment: Record<string, unknown>) => (
                  <Link
                    key={assignment.id as number}
                    to={`/assignments/${assignment.id as number}`}
                    className="block bg-surface border border-border rounded-xl p-5 hover:border-tone-300 dark:hover:border-tone-700 transition-colors shadow-sm"
                  >
                    <h4 className="font-semibold text-text">{assignment.title as string}</h4>
                    <p className="text-sm text-text-muted dark:text-muted mt-1 line-clamp-2">
                      {assignment.description as string}
                    </p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-muted">
                      <span
                        className={`px-2 py-0.5 rounded border ${
                          assignment.status === 'published'
                            ? 'bg-success-100 dark:bg-success-500/10 text-success-700 dark:text-success-400 border-success-200 dark:border-success-500/20'
                            : assignment.status === 'draft'
                            ? 'bg-warning-100 dark:bg-warning-500/10 text-warning-700 dark:text-warning-400 border-warning-200 dark:border-warning-500/20'
                            : 'bg-surface-muted dark:bg-surface-active text-text-muted dark:text-muted border-border'
                        }`}
                      >
                        {assignment.status as string}
                      </span>
                      {assignment.due_at ? (
                        <span>{t("ui.due") + " "}{formatDate(new Date(assignment.due_at as string))}</span>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'announcements' && (
        <AnnouncementList courseId={courseIdNum} isTeacher={false} />
      )}

      {activeTab === 'forums' && (
        <ForumList courseId={courseIdNum} isTeacher={false} />
      )}
    </div>
  );
}
