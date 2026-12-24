import { useTranslation } from "react-i18next";
import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../api/client';
import type { CourseGradebookData } from '../../types';
import { BookOpen, CheckCircle, EyeOff, Layers } from 'lucide-react';
import { LoadingState, ErrorState } from '../../components/ui/StateViews';

export const StudentGradebook: React.FC = () => {
  const { t } = useTranslation();
  const { courseId } = useParams<{ courseId: string }>();
  const { token } = useAuth();
  
  const { data: gradebook, isLoading: loading, error: queryError, refetch } = useQuery({
    queryKey: ['gradebook', courseId, 'me'],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/gradebook/me`, { token });
      if (res.error) throw new Error(res.error);
      return res.data as CourseGradebookData;
    },
    enabled: !!courseId && !!token,
  });

  const error = queryError ? queryError.message : null;

  if (loading) {
    return <LoadingState message={t("ui.loadingYourAcademicGradebook")} />;
  }

  if (error || !gradebook) {
    return (
      <ErrorState
        title={t("ui.gradebookError")}
        message={error || t("ui.unableToLoadGradebookMatrix")}
        onRetry={refetch}
      />
    );
  }

  const letterColor = 
    gradebook.letter_grade === 'A' ? 'bg-success-500 text-white' :
    gradebook.letter_grade === 'B' ? 'bg-brand-500 text-white' :
    gradebook.letter_grade === 'C' ? 'bg-warning-500 text-white' :
    gradebook.letter_grade === 'D' ? 'bg-warning-500 text-white' :
    'bg-danger-500 text-white';

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header Summary */}
      <div className="bg-surface rounded-xl shadow-sm border border-border p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <span className="text-xs font-bold tracking-wider text-action-link dark:text-action-link uppercase">{t("ui.studentCentralizedGradebook")}</span>
          <h1 className="text-2xl font-bold text-text mt-1">{t("ui.courseAcademicPerformance")}</h1>
          <p className="text-sm text-muted mt-1">{t("ui.weightedAssessmentResultsAndOfficialCourseStanding")}</p>
        </div>

        <div className="flex items-center gap-4 bg-surface-muted dark:bg-surface-elevated p-4 rounded-xl border border-border">
          <div className="text-center px-3">
            <span className="text-xs text-muted block uppercase font-medium">{t("ui.weightedTotal")}</span>
            <span className="text-3xl font-extrabold text-text">{gradebook.overall_percent}%</span>
          </div>
          <div className="h-10 w-px bg-tone-300 dark:bg-border"></div>
          <div className="text-center px-3">
            <span className="text-xs text-muted block uppercase font-medium">{t("ui.letterGrade")}</span>
            <span className={`inline-block px-3 py-1 text-xl font-bold rounded-lg ${letterColor} mt-0.5`}>
              {gradebook.letter_grade}
            </span>
          </div>
        </div>
      </div>

      {/* Weighted Category Summary Cards */}
      {gradebook.categories && gradebook.categories.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {gradebook.categories.map(cat => (
            <div key={cat.id} className="bg-surface-elevated rounded-xl shadow-sm border border-border p-5 space-y-2">
              <div className="flex justify-between items-center text-sm font-semibold text-text">
                <span className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-action-link dark:text-action-link" /> {cat.title}
                </span>
                <span className="text-xs bg-brand-50 dark:bg-brand-500/20 text-action-link dark:text-brand-300 px-2 py-0.5 rounded-full font-bold">
                  {t("ui.weight") + " "}{cat.weight}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grade Items Breakdown Table */}
      <div className="bg-surface rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="p-5 border-b border-tone-100 dark:border-border flex justify-between items-center">
          <h3 className="font-bold text-text text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-action-link dark:text-action-link" /> {" " + t("ui.assessmentItemsGrades")}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="bg-surface-muted dark:bg-surface-elevated border-b border-border text-xs font-bold uppercase text-muted tracking-wider">
              <tr>
                <th className="p-4">{t("ui.itemTitle")}</th>
                <th className="p-4">{t("ui.type")}</th>
                <th className="p-4">{t("ui.weight2")}</th>
                <th className="p-4">{t("ui.score")}</th>
                <th className="p-4">{t("ui.grade")}</th>
                <th className="p-4">{t("ui.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-tone-100 dark:divide-border text-secondary">
              {gradebook.items.map(item => {
                const isReleased = item.is_released;
                return (
                  <tr key={item.id} className="hover:bg-surface-muted/50 dark:hover:bg-surface-elevated transition">
                    <td className="p-4 font-semibold text-text">{item.title}</td>
                    <td className="p-4">
                      <span className="capitalize px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-active text-secondary">
                        {item.item_type}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs">{item.weight}%</td>
                    <td className="p-4 font-mono">
                      {isReleased ? (
                        item.score !== null ? (
                          <span className="font-bold text-text">
                            {item.score} <span className="text-xs text-text-muted dark:text-text-muted font-normal">/ {item.max_points}</span>
                          </span>
                        ) : (
                          <span className="text-text-muted dark:text-text-muted italic">{t("ui.notGraded")}</span>
                        )
                      ) : (
                        <span className="text-text-muted dark:text-text-muted italic flex items-center gap-1">
                          <EyeOff className="w-3.5 h-3.5 text-warning-500" /> {" " + t("ui.unreleased")}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {isReleased && item.score !== null ? (
                        <span className="font-bold px-2 py-0.5 rounded bg-surface-active text-text text-xs">
                          {item.letter}
                        </span>
                      ) : (
                        <span className="text-text-muted dark:text-text-muted">-</span>
                      )}
                    </td>
                    <td className="p-4">
                      {isReleased ? (
                        <span className="inline-flex items-center gap-1 text-success-600 text-xs font-semibold">
                          <CheckCircle className="w-3.5 h-3.5" /> {" " + t("ui.released")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-warning-600 text-xs font-medium">
                          <EyeOff className="w-3.5 h-3.5" /> {" " + t("ui.pendingRelease")}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
