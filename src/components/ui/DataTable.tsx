import React from 'react';

/**
 * DataTable (ui/DataTable)
 * Composable presentation-oriented table primitive (DataTable, DataTableHeader, DataTableBody, DataTableRow, DataTableCell).
 * Responsibility: Styled surface card table layout wrapper for custom row cell formatters and JSX composition.
 */
export interface DataTableProps {
  children: React.ReactNode;
  className?: string;
}

export const DataTable: React.FC<DataTableProps> = ({ children, className = '' }) => {
  return (
    <div className={`w-full overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-surface ${className}`}>
      <table className="w-full text-left border-collapse text-sm">
        {children}
      </table>
    </div>
  );
};

export const DataTableHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <thead className={`bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 ${className}`}>
      {children}
    </thead>
  );
};

export const DataTableBody: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return <tbody className={`divide-y divide-slate-200 dark:divide-slate-800 ${className}`}>{children}</tbody>;
};

export const DataTableRow: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}> = ({ children, onClick, className = '' }) => {
  return (
    <tr
      onClick={onClick}
      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </tr>
  );
};

export const DataTableCell: React.FC<{
  children: React.ReactNode;
  isHeader?: boolean;
  align?: 'left' | 'center' | 'right';
  className?: string;
}> = ({ children, isHeader = false, align = 'left', className = '' }) => {
  const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  const Tag = isHeader ? 'th' : 'td';

  return (
    <Tag className={`px-4 py-3 text-slate-700 dark:text-slate-300 ${alignClass} ${className}`}>
      {children}
    </Tag>
  );
};
