import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { teacherCoursesKey } from '../../api/queryKeys';
import { Link } from 'react-router-dom';
import { Panel } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/StateViews';
import { StatusBadge } from '../../components/ui/StatusBadge';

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

export function TeacherCourses() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: teacherCoursesKey(),
    queryFn: () => callApi('GET', '/courses', { token }),
  });

  const rawCourses = data?.data;
  const courses = Array.isArray(rawCourses) ? (rawCourses as Course[]) : [];

  if (isLoading) {
    return <LoadingState message={t("ui.loadingCurriculumCoursesDatabase")} />;
  }

  if (error) {
    return (
      <ErrorState
        title={t("ui.courseLoadError")}
        message={t("ui.failedToLoadCoursesDatabase")}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 font-sans max-w-7xl mx-auto px-4">
      <PageHeader
        title={t("ui.activeCurriculum")}
        description={t("ui.manageYourAcademicModulesAndCourseSettings")}
        action={
          <CourseFormButton onCreated={() => queryClient.invalidateQueries({ queryKey: teacherCoursesKey() })} />
        }
      />

      {courses.length === 0 ? (
        <EmptyState
          title={t("ui.noActiveCoursesYet")}
          message={t("ui.noActiveCoursesConfiguredCreateYourFirst")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map(course => (
            <Link key={course.id} to={`/courses/${course.id}`}>
              <Panel variant="bordered" className="p-5 hover:border-primary-light/40 transition-all group">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-semibold text-base text-text group-hover:text-primary-light transition-colors">
                      {course.name}
                    </h3>
                    <p className="text-xs text-muted mt-1 line-clamp-2">{course.description}</p>
                  </div>
                  <StatusBadge status={course.ai_grading_mode} />
                </div>
                <div className="flex items-center gap-4 mt-4 text-xs font-mono text-muted border-t border-border-subtle pt-3">
                  <span>{course.students_count} {t("ui.students2")}</span>
                  <span className="w-1 h-1 rounded-full bg-disabled" />
                  <span>{course.topics_count} {t("ui.topics")}</span>
                  <span className="w-1 h-1 rounded-full bg-disabled" />
                  <span>{course.assignments_count} {t("ui.assignments2")}</span>
                </div>
              </Panel>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function CourseFormButton({ onCreated }: { onCreated: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [aiGradingMode, setAiGradingMode] = useState('review_required');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { token } = useAuth();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const result = await callApi('POST', '/courses', {
      token,
      body: { name, description, ai_grading_mode: aiGradingMode },
    });
    if (result.error) {
      setError(result.error);
      setSaving(false);
    } else {
      setOpen(false);
      setName('');
      setDescription('');
      setAiGradingMode('review_required');
      setSaving(false);
      onCreated();
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="primary" size="md">
        <Plus className="w-4 h-4" />
        {t("ui.createNewCourse")}
      </Button>
      {open && (
        <div className="fixed inset-0 bg-app/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-sans">
          <Panel variant="bordered" className="w-full max-w-lg p-6 space-y-4">
            <h3 className="text-lg font-display font-bold text-text">{t("ui.createNewCourseModule")}</h3>
            {error && (
              <div className="bg-danger/10 border border-danger/30 text-danger px-3.5 py-2.5 rounded-[8px] text-xs font-mono">
                {error}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1.5">{t("ui.courseName")}</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  className="w-full bg-surface border border-border-subtle/15 rounded-[8px] px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder={t("ui.advancedCalculusMath402")}
                />
              </div>
              <div>
                <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1.5">{t("ui.description")}</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-surface border border-border-subtle/15 rounded-[8px] px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder={t("ui.moduleObjectivesAndSyllabus")}
                />
              </div>
              <div>
                <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1.5">{t("ui.aiGradingMode")}</label>
                <select
                  value={aiGradingMode}
                  onChange={e => setAiGradingMode(e.target.value)}
                  className="w-full bg-surface border border-border-subtle/15 rounded-[8px] px-3 py-2 text-xs font-mono text-text focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="review_required">{t("ui.reviewRequiredHumanCalibrationMandatory")}</option>
                  <option value="auto_release">{t("ui.autoReleaseDirectSignalOutput")}</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  {t("ui.cancel")}
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={saving}>
                  {t("ui.confirmCreation")}
                </Button>
              </div>
            </form>
          </Panel>
        </div>
      )}
    </>
  );
}
