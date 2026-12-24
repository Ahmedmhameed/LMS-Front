import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { Search, Eye, EyeOff, Edit3, ChevronUp, ChevronDown } from 'lucide-react';
import { Panel, PanelHeader } from '../ui/Panel';
import type { TeacherGradebookMatrixData, GradeItem } from '../../types';
import type { OverrideModalData } from './GradebookOverrideDialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

interface GradebookTableProps {
  courseId: string;
  data: TeacherGradebookMatrixData;
  setOverrideModal: (data: OverrideModalData) => void;
}

export const GradebookTable: React.FC<GradebookTableProps> = ({ courseId, data, setOverrideModal }) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedStudentId, setExpandedStudentId] = useState<number | null>(null);

  const filteredStudents = data.students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleReleaseMutation = useMutation({
    mutationFn: async (item: GradeItem) => {
      if (!token) throw new Error(t("shared.missingSession"));
      const endpoint = item.is_released ? `/grade-items/${item.id}/unrelease` : `/grade-items/${item.id}/release`;
      const res = await callApi('POST', endpoint, { token });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gradebook', courseId] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleToggleRelease = (item: GradeItem) => {
    toggleReleaseMutation.mutate(item);
  };

  return (
    <Panel variant="default" className="overflow-hidden">
      <PanelHeader className="bg-surface-muted/50 dark:bg-surface/50">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 absolute start-3 top-2.5 text-text-muted" />
          <input
            type="text"
            placeholder={t("ui.searchStudent")}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full ps-9 pe-4 py-1.5 bg-surface border border-border rounded-lg text-xs text-text focus:outline-none focus:ring-2 focus:ring-focus/50"
          />
        </div>
        <span className="text-xs text-muted font-mono">
          {filteredStudents.length} / {data.students.length} {t("ui.students2")}
        </span>
      </PanelHeader>

      {/* 1. Desktop Matrix Table (Hidden < md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-start border-collapse text-xs">
          <thead>
            <tr className="bg-surface-muted dark:bg-surface-elevated border-b border-border text-text-muted dark:text-muted font-semibold uppercase">
              <th className="p-3 min-w-[200px] sticky start-0 bg-surface-muted dark:bg-surface-elevated z-20 border-e border-border">{t("ui.student")}</th>
              {data.grade_items.map(item => (
                <th key={item.id} className="p-3 min-w-[140px] text-center border-e border-border">
                  <div className="flex flex-col items-center gap-1">
                    <span className="font-bold text-text truncate max-w-[120px]">{item.title}</span>
                    <span className="text-[10px] text-text-muted font-mono">{t("ui.max") + " "}{item.max_points} {t("ui.pts")}</span>
                    <button
                      onClick={() => handleToggleRelease(item)}
                      className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition ${
                        item.is_released ? 'bg-success-500/15 text-success-600 dark:text-success-400 border border-success-500/30' : 'bg-warning-500/15 text-warning-600 dark:text-warning-400 border border-warning-500/30'
                      }`}
                    >
                      {item.is_released ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {item.is_released ? t("ui.released") : t("ui.hidden")}
                    </button>
                  </div>
                </th>
              ))}
              <th className="p-3 min-w-[100px] text-center bg-tone-200 dark:bg-surface-hover text-text dark:text-white font-mono font-extrabold">{t("ui.total")}</th>
              <th className="p-3 min-w-[80px] text-center bg-tone-200 dark:bg-surface-hover text-text dark:text-white font-bold">{t("ui.letter")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tone-100 dark:divide-border/60 text-text-secondary dark:text-text">
            {filteredStudents.map(student => {
              const total = data.totals[student.id];
              return (
                <tr key={student.id} className="hover:bg-surface-muted dark:hover:bg-surface-elevated transition">
                  <td className="p-3 sticky start-0 bg-surface font-medium border-e border-border z-20">
                    <div className="font-bold text-text">{student.name}</div>
                    <div className="text-[10px] font-mono text-text-muted">{student.email}</div>
                  </td>

                  {data.grade_items.map(item => {
                    const grade = data.matrix[student.id]?.[item.id];
                    const hasOverride = grade?.override_score !== null && grade?.override_score !== undefined;
                    const score = grade?.effective_score;

                    return (
                      <td key={item.id} className="p-3 text-center border-e border-tone-100 dark:border-border/60 font-mono">
                        <div className="flex items-center justify-center gap-1 group">
                          <span className={`font-bold ${hasOverride ? 'text-brand-600 dark:text-brand-400 underline' : 'text-text'}`}>
                            {score !== null && score !== undefined ? score : '—'}
                          </span>
                          <button
                            onClick={() =>
                              setOverrideModal({
                                itemId: item.id,
                                studentId: student.id,
                                studentName: student.name,
                                itemTitle: item.title,
                                currentScore: score ?? null,
                              })
                            }
                            className="opacity-0 group-hover:opacity-100 p-1 text-text-muted hover:text-action-link dark:hover:text-action-link transition"
                            title={t("ui.overrideGrade")}
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                        {hasOverride && (
                          <span className="text-[9px] text-brand-500 font-mono block">{t("ui.overridden")}</span>
                        )}
                      </td>
                    );
                  })}

                  <td className="p-3 text-center bg-surface-muted dark:bg-surface-elevated font-mono font-extrabold text-text border-e border-border">
                    {total?.overall_percent ?? 0}%
                  </td>
                  <td className="p-3 text-center bg-surface-muted dark:bg-surface-elevated font-bold">
                    <span className="px-2 py-0.5 rounded bg-brand-600 text-white font-mono text-xs">
                      {total?.letter_grade || 'F'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 2. Mobile Card Stack Fallback (< md) */}
      <div className="md:hidden divide-y divide-tone-200 dark:divide-border">
        {filteredStudents.map(student => {
          const total = data.totals[student.id];
          const isExpanded = expandedStudentId === student.id;

          return (
            <div key={student.id} className="p-4 space-y-3 bg-surface">
              <div
                onClick={() => setExpandedStudentId(isExpanded ? null : student.id)}
                className="flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-500/15 text-action-link dark:text-action-link font-bold flex items-center justify-center text-xs border border-brand-500/30">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-text">{student.name}</h4>
                    <p className="text-[11px] font-mono text-muted">{student.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-end">
                    <span className="text-sm font-bold font-mono text-action-link dark:text-brand-300">
                      {total?.overall_percent ?? 0}%
                    </span>
                    <span className="ms-1.5 px-2 py-0.5 rounded bg-brand-600 text-white font-mono text-xs">
                      {total?.letter_grade || 'F'}
                    </span>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                </div>
              </div>

              {isExpanded && (
                <div className="pt-3 border-t border-tone-100 dark:border-border space-y-2">
                  <h5 className="text-xs font-bold text-muted uppercase tracking-wider">{t("ui.gradeBreakdown")}</h5>
                  <div className="space-y-2">
                    {data.grade_items.map(item => {
                      const grade = data.matrix[student.id]?.[item.id];
                      const hasOverride = grade?.override_score !== null && grade?.override_score !== undefined;
                      const score = grade?.effective_score;

                      return (
                        <div key={item.id} className="flex items-center justify-between p-2.5 rounded-lg bg-surface-muted dark:bg-surface-elevated text-xs">
                          <div>
                            <p className="font-semibold text-text">{item.title}</p>
                            <p className="text-[10px] text-text-muted font-mono">{t("ui.max") + " "}{item.max_points} {t("ui.pts")}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`font-mono font-bold ${hasOverride ? 'text-brand-600 dark:text-brand-400 underline' : 'text-text'}`}>
                              {score !== null && score !== undefined ? score : '—'}
                            </span>
                            <button
                              onClick={() =>
                                setOverrideModal({
                                  itemId: item.id,
                                  studentId: student.id,
                                  studentName: student.name,
                                  itemTitle: item.title,
                                  currentScore: score ?? null,
                                })
                              }
                              className="p-1 text-text-muted hover:text-action-link dark:hover:text-action-link"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
};
