import { useTranslation } from "react-i18next";
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { studentCourseCatalogKey, studentCoursesKey } from '../../api/queryKeys';
import { toast } from 'sonner';

export interface Course {
  id: number;
  name: string;
  description: string;
  ai_grading_mode: string;
  teacher_id: number;
  students_count: number;
  topics_count: number;
  assignments_count: number;
  visibility?: 'public' | 'hidden';
  enrollment_mode?: 'auto_accept' | 'approval_required' | 'code_only';
  user_enrollment_status?: 'active' | 'pending' | 'suspended' | 'cancelled' | 'completed' | null;
  created_at: string;
  updated_at: string;
}

interface CourseCardProps {
  course: Course;
  onCodeJoin?: () => void;
}

export function CourseCard({ course, onCodeJoin }: CourseCardProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const joinMutation = useMutation({
    mutationFn: async () => {
      return callApi('POST', `/courses/${course.id}/join`, { token });
    },
    onSuccess: (res) => {
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(res.message || t("ui.enrollmentRequestSuccessful"));
      queryClient.invalidateQueries({ queryKey: studentCourseCatalogKey() });
      queryClient.invalidateQueries({ queryKey: studentCoursesKey() });
    },
    onError: (err: Error) => {
      toast.error(err.message || t("ui.failedToJoinCourse"));
    }
  });

  const isEnrolled = course.user_enrollment_status === 'active' || course.user_enrollment_status === 'completed';
  const isPending = course.user_enrollment_status === 'pending';
  const isSuspended = course.user_enrollment_status === 'suspended';

  // Determine enrollment button UI
  let enrollmentUI = null;
  if (isEnrolled) {
    enrollmentUI = (
      <span className="px-3 py-1.5 bg-success-500/10 text-success-600 dark:text-success-400 border border-success-500/20 rounded-lg text-xs font-semibold">
        {t("ui.enrolled")}
      </span>
    );
  } else if (isPending) {
    enrollmentUI = (
      <span className="px-3 py-1.5 bg-warning-500/10 text-warning-600 dark:text-warning-400 border border-warning-500/20 rounded-lg text-xs font-semibold">
        {t("ui.pendingApproval")}
      </span>
    );
  } else if (isSuspended) {
    enrollmentUI = (
      <span className="px-3 py-1.5 bg-danger-500/10 text-danger-600 dark:text-danger-400 border border-danger-500/20 rounded-lg text-xs font-semibold">
        {t("ui.suspended")}
      </span>
    );
  } else {
    // Not enrolled
    if (course.enrollment_mode === 'auto_accept') {
      enrollmentUI = (
        <button
          disabled={joinMutation.isPending}
          onClick={(e) => {
            e.preventDefault();
            joinMutation.mutate();
          }}
          className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50"
        >
          {joinMutation.isPending ? t("ui.joining") : t("ui.joinCourse")}
        </button>
      );
    } else if (course.enrollment_mode === 'approval_required') {
      enrollmentUI = (
        <button
          disabled={joinMutation.isPending}
          onClick={(e) => {
            e.preventDefault();
            joinMutation.mutate();
          }}
          className="px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-semibold transition disabled:opacity-50"
        >
          {joinMutation.isPending ? t("ui.requesting") : t("ui.requestEnrollment")}
        </button>
      );
    } else if (course.enrollment_mode === 'code_only') {
      enrollmentUI = (
        <button
          onClick={(e) => {
            e.preventDefault();
            onCodeJoin?.();
          }}
          className="px-3 py-1.5 bg-tone-800 hover:bg-tone-700 text-text-secondary rounded-lg text-xs font-semibold transition"
        >
          {t("ui.joinWithCode")}
        </button>
      );
    }
  }

  const content = (
    <Panel variant="bordered" className={`p-5 transition-all font-sans ${isEnrolled ? "hover:border-primary-light/40 group cursor-pointer" : "cursor-default"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[8px] bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-primary-light" />
          </div>
          <div>
            <h3 className={`font-display font-semibold text-text transition-colors line-clamp-1 ${isEnrolled ? "group-hover:text-primary-light" : ""}`}>
              {course.name}
            </h3>
            <p className="text-xs text-muted line-clamp-2 mt-0.5">{course.description}</p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-[9999px] bg-surface-tint text-text-secondary border border-border-subtle shrink-0">
          {course.ai_grading_mode === 'review_required' ? t("ui.reviewRequired") : t("ui.autoRelease")}
        </span>
      </div>

      <div className="flex items-center justify-between mt-4 border-t border-border-subtle/5 pt-3">
        <div className="flex items-center gap-3 text-xs font-mono text-muted">
          <span>{course.students_count} {" " + t("ui.students2")}</span>
          <span className="w-1 h-1 rounded-full bg-disabled" />
          <span>{course.topics_count} {" " + t("ui.topics")}</span>
          <span className="w-1 h-1 rounded-full bg-disabled" />
          <span>{course.assignments_count} {" " + t("ui.assignments2")}</span>
        </div>
        <div>
          {enrollmentUI}
        </div>
      </div>
    </Panel>
  );

  if (isEnrolled) {
    return <Link to={`/courses/${course.id}`}>{content}</Link>;
  }
  return <div>{content}</div>;
}
