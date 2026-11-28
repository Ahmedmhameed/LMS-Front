import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../hooks/useConfirm';
import {
  BookOpen,
  Users,
  ClipboardList,
  GraduationCap,
  BarChart3,
  Trash2,
  FolderTree,
  HelpCircle,
  Award,
  Megaphone,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import { teacherCourseKey, courseTopicsKey, courseAssignmentsKey, teacherCoursesKey } from '../../api/queryKeys';
import { TopicList } from './TopicList';
import { AssignmentList } from './AssignmentList';
import { QuizList } from './QuizList';
import { GradebookMatrix } from '../../components/gradebook/GradebookMatrix';
import { EnrollmentManager } from './EnrollmentManager';
import { TeacherAnalytics } from './TeacherAnalytics';
import { ModuleSectionTree } from '../../components/ModuleSectionTree';
import { AnnouncementList } from '../../components/AnnouncementList';
import { ForumList } from '../../components/forums/ForumList';
import { StudentProgressTable } from '../../components/StudentProgressTable';
import { GroupManager } from '../../components/GroupManager';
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

interface Topic {
  id: number;
  course_id: number;
  title: string;
  curriculum_text: string | null;
  curriculum_file_path: string | null;
  extraction_status: string | null;
  extraction_error: string | null;
  created_at: string;
  updated_at: string;
}

interface Assignment {
  id: number;
  course_id: number;
  teacher_id: number;
  title: string;
  description: string;
  due_at: string | null;
  ai_grading_mode: string;
  status: string;
  questions_count: number;
  submissions_count: number;
  created_at: string;
  updated_at: string;
}

type Tab = 'overview' | 'modules' | 'topics' | 'assignments' | 'quizzes' | 'gradebook' | 'enrollment' | 'groups' | 'analytics' | 'announcements' | 'forums' | 'progress';

export function TeacherCourseDetail() {
  const { t } = useTranslation();
  const { courseId } = useParams<{ courseId: string }>();
  const courseIdNum = Number(courseId);
  const { token } = useAuth();
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('overview');

  const { data: courseData, isLoading: courseLoading } = useQuery({
    queryKey: teacherCourseKey(courseIdNum),
    queryFn: () => callApi('GET', `/courses/${courseId}`, { token }),
    enabled: !!courseId,
  });

  const { data: topicsData } = useQuery({
    queryKey: courseTopicsKey(courseIdNum),
    queryFn: () => callApi('GET', `/courses/${courseId}/topics`, { token }),
    enabled: !!courseId,
  });

  const { data: assignmentsData } = useQuery({
    queryKey: courseAssignmentsKey(courseIdNum),
    queryFn: () => callApi('GET', `/courses/${courseId}/assignments`, { token }),
    enabled: !!courseId,
  });

  const { data: modulesData, refetch: refetchModules } = useQuery({
    queryKey: ['teacher', 'course', courseIdNum, 'modules'],
    queryFn: () => callApi('GET', `/courses/${courseId}/modules`, { token }),
    enabled: !!courseId,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      callApi('DELETE', `/courses/${id}`, { token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teacherCoursesKey() });
      window.location.href = '/courses';
    },
  });

  const course = courseData?.data as Course | undefined;
  const topics = (topicsData?.data ?? []) as Topic[];
  const assignments = (assignmentsData?.data ?? []) as Assignment[];
  const modules = (modulesData?.data ?? []) as LMSModule[];

  if (courseLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="bg-surface border border-border rounded-xl p-8 text-center shadow-sm">
        <p className="text-danger-600">{t("ui.courseNotFoundOrYouDonT")}</p>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: typeof BookOpen }[] = [
    { key: 'overview', label: t("ui.overview"), icon: BookOpen },
    { key: 'modules', label: t("ui.modules"), icon: FolderTree },
    { key: 'announcements', label: t("ui.announcements"), icon: Megaphone },
    { key: 'forums', label: t("ui.forums"), icon: MessageSquare },
    { key: 'topics', label: t("ui.topics2"), icon: GraduationCap },
    { key: 'assignments', label: t("ui.assignments"), icon: ClipboardList },
    { key: 'quizzes', label: t("ui.quizzesExams"), icon: HelpCircle },
    { key: 'gradebook', label: t("ui.gradebook"), icon: Award },
    { key: 'progress', label: t("ui.progressMatrix"), icon: CheckCircle2 },
    { key: 'enrollment', label: t("ui.enrollment"), icon: Users },
    { key: 'groups', label: t("ui.studentGroups"), icon: Users },
    { key: 'analytics', label: t("ui.analytics"), icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-text">{course.name}</h2>
            <p className="text-muted mt-1">{course.description}</p>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded bg-surface-active text-secondary border border-border shrink-0">
            {course.ai_grading_mode === 'review_required' ? t("ui.reviewRequired") : t("ui.autoRelease")}
          </span>
        </div>

        <div className="flex items-center gap-6 mt-4 text-sm text-muted">
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            {course.students_count} {t("ui.students2")}
          </span>
          <span className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            {course.topics_count} {t("ui.topics")}
          </span>
          <span className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            {course.assignments_count} {t("ui.assignments2")}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <Link
            to="/courses"
            className="text-sm text-action-link hover:underline font-medium"
          >
            {t("ui.backToCourses")}
          </Link>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
        <div className="flex border-b border-border bg-surface overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap ${ tab === t.key ? 'text-action-link border-b-2 border-action-link bg-surface/50' : 'text-muted hover:text-text ' }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'overview' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text">{t("ui.courseOverview")}</h3>
              <p className="text-sm text-muted mb-4">
                {t("ui.manageThisCourseSLearningModulesTopics")}
              </p>
              <ModuleSectionTree
                courseId={courseIdNum}
                modules={modules}
                isTeacher={true}
                token={token}
                onRefresh={refetchModules}
              />
            </div>
          )}

          {tab === 'modules' && (
            <ModuleSectionTree
              courseId={courseIdNum}
              modules={modules}
              isTeacher={true}
              token={token}
              onRefresh={refetchModules}
            />
          )}

          {tab === 'announcements' && (
            <AnnouncementList courseId={courseIdNum} isTeacher={true} />
          )}

          {tab === 'forums' && (
            <ForumList courseId={courseIdNum} isTeacher={true} />
          )}

          {tab === 'progress' && (
            <StudentProgressTable courseId={courseIdNum} />
          )}

          {tab === 'topics' && (
            <TopicList courseId={courseIdNum} topics={topics} />
          )}

          {tab === 'assignments' && (
            <AssignmentList courseId={courseIdNum} assignments={assignments} />
          )}

          {tab === 'quizzes' && (
            <QuizList />
          )}

          {tab === 'gradebook' && (
            <GradebookMatrix />
          )}

          {tab === 'enrollment' && (
            <EnrollmentManager courseId={courseIdNum} courseName={course.name} />
          )}

          {tab === 'groups' && (
            <GroupManager courseId={courseIdNum} isTeacher={true} />
          )}

          {tab === 'analytics' && (
            <TeacherAnalytics courseId={courseIdNum} />
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={async () => {
            const ok = await confirm({
              title: t("ui.deleteCourse"),
              message: t("ui.areYouSureYouWantToDelete3"),
              confirmLabel: t("ui.deleteCourse"),
              danger: true,
            });
            if (ok) {
              deleteMutation.mutate(courseIdNum);
            }
          }}
          className="flex items-center gap-2 text-danger-600 hover:text-danger-700 text-sm font-medium px-4 py-2 rounded-lg border border-border hover:border-danger-500/40 transition-colors shadow-sm"
        >
          <Trash2 className="w-4 h-4" />
          {t("ui.deleteCourse")}
        </button>
      </div>
    </div>
  );
}
