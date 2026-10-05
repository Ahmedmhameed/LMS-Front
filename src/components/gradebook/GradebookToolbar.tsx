import React from 'react';
import { Plus, Download } from 'lucide-react';
import { Panel } from '../ui/Panel';

interface GradebookToolbarProps {
  onAddCategory: () => void;
  onExportCsv: () => void;
}

export const GradebookToolbar: React.FC<GradebookToolbarProps> = ({ onAddCategory, onExportCsv }) => {
  return (
    <Panel variant="bordered" className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <span className="text-xs font-bold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase">Course Administration</span>
        <h1 className="text-2xl font-extrabold text-text mt-1">Gradebook Matrix</h1>
        <p className="text-xs text-muted mt-1">View student performance, manage category weights, and override grades.</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onAddCategory}
          className="px-4 py-2 border border-border rounded-lg text-xs font-semibold text-slate-700 dark:text-text hover:bg-slate-100 dark:hover:bg-surface-elevated flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Add Category
        </button>
        <button
          onClick={onExportCsv}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 flex items-center gap-1.5 transition shadow-xs"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>
    </Panel>
  );
};
