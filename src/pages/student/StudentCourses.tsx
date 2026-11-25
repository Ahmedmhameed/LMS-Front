import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CourseCard, type Course } from '../../components/student/CourseCard';
import { studentCoursesKey, studentCourseCatalogKey } from '../../api/queryKeys';
import { SelfEnrollmentModal } from '../../components/SelfEnrollmentModal';
import { CourseCatalog } from '../../components/student/CourseCatalog';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/StateViews';
import { BookMarked, Compass } from 'lucide-react';
import { toast } from 'sonner';

export function StudentCourses() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [showSelfEnroll, setShowSelfEnroll] = useState(false);
  const [activeTab, setActiveTab] = useState<'my_courses' | 'discover'>('my_courses');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: studentCoursesKey(),
    queryFn: () => callApi('GET', '/student/courses', { token }),
  });

  const rawCourses = data?.data;
  const courses = Array.isArray(rawCourses) ? (rawCourses as Course[]) : [];

  const handleEnrollSuccess = (courseName: string) => {
    queryClient.invalidateQueries({ queryKey: studentCoursesKey() });
    queryClient.invalidateQueries({ queryKey: studentCourseCatalogKey() });
    toast.success(`Successfully enrolled in ${courseName}!`);
  };

  return (
    <div className="space-y-6 font-sans max-w-7xl mx-auto px-4">
      <PageHeader
        title={t("ui.courseEnrollment")}
        description={t("ui.manageYourAcademicJourney")}
        action={
          <Button
            variant="primary"
            onClick={() => setShowSelfEnroll(true)}
          >
            {t("ui.joinCourseWithCode")}
          </Button>
        }
      />

      <div className="flex border-b border-border space-x-6">
        <button
          onClick={() => setActiveTab('my_courses')}
          className={`flex items-center gap-2 py-3 border-b-2 text-sm font-medium transition-colors ${
            activeTab === 'my_courses'
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-text"
          }`}
        >
          <BookMarked className="w-4 h-4" />
          {t("ui.myCourses")}
        </button>
        <button
          onClick={() => setActiveTab('discover')}
          className={`flex items-center gap-2 py-3 border-b-2 text-sm font-medium transition-colors ${
            activeTab === 'discover'
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-text"
          }`}
        >
          <Compass className="w-4 h-4" />
          {t("ui.discoverCourses")}
        </button>
      </div>

      {activeTab === 'my_courses' ? (
        <div className="space-y-4">
          {isLoading ? (
            <LoadingState message={t("ui.loadingYourCourses")} />
          ) : error ? (
            <ErrorState
              title={t("ui.courseLoadError")}
              message={t("ui.failedToLoadYourCoursesDatabase")}
              onRetry={refetch}
            />
          ) : courses.length === 0 ? (
            <EmptyState
              title={t("ui.noCoursesYet")}
              message={t("ui.youAreNotEnrolledInAnyCourses")}
              action={
                <Button variant="outline" size="sm" onClick={() => setShowSelfEnroll(true)}>
                  {t("ui.joinWithCode")}
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map(course => (
                <CourseCard 
                  key={course.id} 
                  course={{...course, user_enrollment_status: course.user_enrollment_status ?? 'active'}} 
                  onCodeJoin={() => setShowSelfEnroll(true)} 
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <CourseCatalog onCodeJoin={() => setShowSelfEnroll(true)} />
      )}

      <SelfEnrollmentModal
        token={token}
        isOpen={showSelfEnroll}
        onClose={() => setShowSelfEnroll(false)}
        onSuccess={handleEnrollSuccess}
      />
    </div>
  );
}
