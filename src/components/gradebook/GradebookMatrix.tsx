import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../api/client';
import type { TeacherGradebookMatrixData } from '../../types';
import { Panel } from '../ui/Panel';
import { Layers } from 'lucide-react';

import { GradebookToolbar } from './GradebookToolbar';
import { GradebookTable } from './GradebookTable';
import { GradeCategoryDialog } from './GradeCategoryDialog';
import { GradebookOverrideDialog, type OverrideModalData } from './GradebookOverrideDialog';

export const GradebookMatrix: React.FC = () => {
  const { t } = useTranslation();
  const { courseId } = useParams<{ courseId: string }>();
  const { token } = useAuth();

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [overrideModal, setOverrideModal] = useState<OverrideModalData | null>(null);

  const { data, isLoading: loading, error: queryError } = useQuery({
    queryKey: ['gradebook', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/gradebook`, { token });
      if (res.error) throw new Error(res.error);
      return res.data as TeacherGradebookMatrixData;
    },
    enabled: !!courseId && !!token,
  });

  const exportCSV = () => {
    if (!data) return;
    let csv = 'Student ID,Student Name,Email,';
    data.grade_items.forEach(item => {
      csv += `"${item.title} (${item.max_points}pts)",`;
    });
    csv += 'Overall %,Letter Grade\n';

    data.students.forEach(student => {
      csv += `${student.id},"${student.name}","${student.email}",`;
      data.grade_items.forEach(item => {
        const grade = data.matrix[student.id]?.[item.id];
        const score = grade?.effective_score ?? '';
        csv += `${score},`;
      });
      const tot = data.totals[student.id];
      csv += `${tot?.overall_percent ?? ''},"${tot?.letter_grade ?? ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `course-${courseId}-gradebook.csv`;
    a.click();
  };

  const error = queryError ? queryError.message : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Panel variant="bordered" className="p-6 text-danger-600 dark:text-danger-400 font-sans">
        <p className="font-semibold">{t("ui.failedToLoadTeacherGradebookMatrix")}</p>
        <p className="text-xs font-mono mt-1">{error}</p>
      </Panel>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-sans">
      <GradebookToolbar
        onAddCategory={() => setShowCategoryModal(true)}
        onExportCsv={exportCSV}
      />

      {/* Category Weight Summary Bar */}
      {data.categories && data.categories.length > 0 && (
        <Panel variant="bordered" className="p-4 flex flex-wrap gap-3 items-center">
          <span className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-action-link dark:text-action-link" /> {t("ui.categories")}
          </span>
          {data.categories.map(cat => (
            <div key={cat.id} className="px-3 py-1.5 bg-surface-muted dark:bg-surface rounded-lg border border-border text-xs flex items-center gap-2">
              <span className="font-semibold text-text">{cat.title}</span>
              <span className="bg-brand-500/15 text-action-link dark:text-action-link px-1.5 py-0.5 rounded font-mono font-bold text-[11px]">{cat.weight}%</span>
            </div>
          ))}
        </Panel>
      )}

      <GradebookTable
        courseId={courseId!}
        data={data}
        setOverrideModal={setOverrideModal}
      />

      {showCategoryModal && (
        <GradeCategoryDialog
          courseId={courseId!}
          onClose={() => setShowCategoryModal(false)}
        />
      )}

      {overrideModal && (
        <GradebookOverrideDialog
          courseId={courseId!}
          overrideData={overrideModal}
          onClose={() => setOverrideModal(null)}
        />
      )}
    </div>
  );
};
