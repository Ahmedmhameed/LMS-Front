import { useTranslation } from "react-i18next";
import React from 'react';
import { Plus, Download } from 'lucide-react';
import { Panel } from '../ui/Panel';

interface GradebookToolbarProps {
  onAddCategory: () => void;
  onExportCsv: () => void;
}

export const GradebookToolbar: React.FC<GradebookToolbarProps> = ({ onAddCategory, onExportCsv }) => {
  const { t } = useTranslation();
  return (
    <Panel variant="bordered" className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <span className="text-xs font-bold tracking-wider text-action-link dark:text-action-link uppercase">{t("ui.courseAdministration")}</span>
        <h1 className="text-2xl font-extrabold text-text mt-1">{t("ui.gradebookMatrix")}</h1>
        <p className="text-xs text-muted mt-1">{t("ui.viewStudentPerformanceManageCategoryWeightsAnd")}</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onAddCategory}
          className="px-4 py-2 border border-border rounded-lg text-xs font-semibold text-text-secondary dark:text-text hover:bg-surface-muted dark:hover:bg-surface-elevated flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4 text-action-link dark:text-action-link" /> {t("ui.addCategory")}
        </button>
        <button
          onClick={onExportCsv}
          className="px-4 py-2 bg-brand-600 text-white rounded-lg text-xs font-semibold hover:bg-brand-700 flex items-center gap-1.5 transition shadow-xs"
        >
          <Download className="w-4 h-4" /> {t("ui.exportCsv")}
        </button>
      </div>
    </Panel>
  );
};
