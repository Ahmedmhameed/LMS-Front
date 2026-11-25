import { useTranslation } from "react-i18next";
import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CourseCard, type Course } from './CourseCard';
import { studentCourseCatalogKey } from '../../api/queryKeys';
import { Panel } from '../ui/Panel';
import { Search } from 'lucide-react';

interface Props {
  onCodeJoin: () => void;
}

export function CourseCatalog({ onCodeJoin }: Props) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: studentCourseCatalogKey(),
    queryFn: () => callApi('GET', '/courses', { token }),
  });

  const rawCourses = data?.data;

  const filteredCourses = useMemo(() => {
    const courses = Array.isArray(rawCourses) ? (rawCourses as Course[]) : [];
    if (!searchQuery.trim()) return courses;
    const lowerQuery = searchQuery.toLowerCase();
    return courses.filter(
      (c) =>
        c.name.toLowerCase().includes(lowerQuery) ||
        c.description?.toLowerCase().includes(lowerQuery)
    );
  }, [rawCourses, searchQuery]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <Panel variant="bordered" className="p-8 text-center font-sans">
        <p className="text-danger font-mono text-xs">{t("ui.failedToLoadCourseCatalog")}</p>
      </Panel>
    );
  }

  return (
    <div className="space-y-5 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-display font-semibold text-text">{t("ui.discoverCourses")}</h3>
          <p className="text-xs text-muted mt-0.5">{t("ui.exploreAndJoinPublicCourses")}</p>
        </div>
        
        <div className="relative max-w-sm w-full">
          <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted" />
          </div>
          <input
            type="text"
            placeholder={t("ui.searchCourses")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full ps-10 pe-3 py-2 border border-border-subtle bg-surface-active rounded-xl text-sm text-text placeholder-muted focus:outline-none focus:ring-1 focus:ring-primary-light focus:border-primary-light transition-colors"
          />
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <Panel variant="subtle" className="p-8 text-center font-sans">
          <p className="text-xs font-mono text-muted">{t("ui.noCoursesFoundMatchingYourCriteria")}</p>
        </Panel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} onCodeJoin={onCodeJoin} />
          ))}
        </div>
      )}
    </div>
  );
}
