import React from 'react';

/**
 * Table (ui/Table)
 * Raw semantic HTML table element wrappers (Table, TableHeader, TableBody, TableRow, TableHead, TableCell).
 * Responsibility: Low-level semantic HTML markup for un-styled or custom-styled table structures.
 */
export interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export function Table({ children, className = '' }: TableProps) {
  return (
    <div className={`w-full overflow-x-auto border border-[var(--border-subtle)] rounded bg-[var(--surface-0)] shadow-xs ${className}`}>
      <table className="w-full text-sm text-start border-collapse">
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ children }: { children: React.ReactNode }) {
  return (
    <thead className="bg-[var(--surface-1)] text-[var(--graphite-600)] dark:text-[var(--graphite-400)] border-b border-[var(--border-subtle)] font-medium text-xs uppercase tracking-wider">
      {children}
    </thead>
  );
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-[var(--border-subtle)]/60">{children}</tbody>;
}

export function TableRow({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <tr
      onClick={onClick}
      className={`hover:bg-[var(--surface-1)] transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </tr>
  );
}

export function TableHead({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <th className={`px-4 py-3 font-semibold text-[var(--graphite-900)] dark:text-[var(--graphite-100)] ${className}`}>{children}</th>;
}

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
  className?: string;
}

export function TableCell({ children, className = '', ...props }: TableCellProps) {
  return <td className={`px-4 py-3 text-[var(--graphite-800)] dark:text-[var(--graphite-200)] font-sans ${className}`} {...props}>{children}</td>;
}
