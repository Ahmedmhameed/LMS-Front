import type { ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useUrlState } from "../../hooks/useUrlState";

/**
 * DataTable (admin/DataTable)
 * Feature/data-driven grid widget with URL state sorting, pagination controls, multi-select checkboxes, and loading skeletons.
 * Responsibility: Complete admin data grid widget driven by column definitions and URL parameter state.
 */
export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render: (row: T) => ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  keyField: keyof T;
  isLoading?: boolean;
  onRowClick?: (row: T) => void;
  selectedIds?: Set<string | number>;
  onSelectionChange?: (ids: Set<string | number>) => void;
  rowActions?: (row: T) => ReactNode;
  meta?: {
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
  };
}

export function DataTable<T>({
  data,
  columns,
  keyField,
  isLoading,
  onRowClick,
  selectedIds,
  onSelectionChange,
  rowActions,
  meta
}: DataTableProps<T>) {
  const { getParam, setParam } = useUrlState();
  const sort = getParam("sort");
  const dir = getParam("dir", "asc");

  const handleSort = (key: string) => {
    if (sort === key) {
      if (dir === "asc") {
        setParam("dir", "desc");
      } else {
        setParam("sort", null);
        setParam("dir", null);
      }
    } else {
      setParam("sort", key);
      setParam("dir", "asc");
    }
  };

  const allSelected = data.length > 0 && selectedIds?.size === data.length;

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(data.map(d => String(d[keyField]))));
    }
  };

  const toggleRow = (id: string | number) => {
    if (!onSelectionChange || !selectedIds) return;
    const newSelected = new Set(selectedIds);
    const idStr = String(id);
    if (newSelected.has(idStr)) {
      newSelected.delete(idStr);
    } else {
      newSelected.add(idStr);
    }
    onSelectionChange(newSelected);
  };

  return (
    <div className="bg-surface border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto min-h-[300px]">
        <table className="w-full text-left border-collapse whitespace-nowrap sm:whitespace-normal">
          <thead>
            <tr className="border-b border-border bg-surface-elevated text-sm text-muted">
              {onSelectionChange && (
                <th scope="col" className="w-12 px-4 py-3 sticky left-0 bg-surface-elevated z-10 border-r border-border md:border-r-0">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="w-4 h-4 rounded border-border text-indigo-600 focus:ring-indigo-500 bg-canvas"
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3 font-medium transition-colors ${col.width || ""} ${
                    col.sortable ? "cursor-pointer hover:text-text" : ""
                  }`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {col.sortable && sort === col.key && (
                      <span className="text-indigo-500">
                        {dir === "asc" ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {rowActions && (
                <th scope="col" className="w-12 px-4 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              // Loading Skeleton
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {onSelectionChange && <td className="px-4 py-4 sticky left-0 bg-surface z-10"><div className="w-4 h-4 bg-surface-elevated rounded" /></td>}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-4">
                      <div className="h-4 bg-surface-elevated rounded w-3/4" />
                    </td>
                  ))}
                  {rowActions && <td className="px-4 py-4"></td>}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (onSelectionChange ? 1 : 0) + (rowActions ? 1 : 0)} className="px-4 py-12 text-center text-muted">
                  No data found.
                </td>
              </tr>
            ) : (
              data.map((row) => {
                const idStr = String(row[keyField]);
                const isSelected = selectedIds?.has(idStr);
                
                return (
                  <tr
                    key={idStr}
                    className={`group transition-colors ${
                      onRowClick ? "cursor-pointer hover:bg-surface-elevated/50" : ""
                    } ${isSelected ? "bg-indigo-50/30 dark:bg-indigo-900/10" : ""}`}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest('button, input, a')) return;
                      onRowClick?.(row);
                    }}
                  >
                    {onSelectionChange && (
                      <td className="px-4 py-3 sticky left-0 bg-surface group-hover:bg-surface-elevated/50 z-10 border-r border-border md:border-r-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(idStr)}
                          className="w-4 h-4 rounded border-border text-indigo-600 focus:ring-indigo-500 bg-canvas"
                          aria-label={`Select row ${idStr}`}
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3 text-sm text-text">
                        {col.render(row)}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          {rowActions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {meta && meta.last_page > 1 && (
        <div className="p-4 border-t border-border bg-surface flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm text-muted">
            Showing <span className="font-medium text-text">{(meta.current_page - 1) * meta.per_page + 1}</span> to{" "}
            <span className="font-medium text-text">{Math.min(meta.current_page * meta.per_page, meta.total)}</span> of{" "}
            <span className="font-medium text-text">{meta.total}</span> results
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setParam("page", String(meta.current_page - 1))}
              disabled={meta.current_page === 1}
              className="px-3 py-1.5 text-sm font-medium border border-border rounded-lg bg-surface text-text hover:bg-surface-elevated disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            
            {/* Simple page numbers for now */}
            <div className="hidden sm:flex items-center gap-1">
              {Array.from({ length: Math.min(5, meta.last_page) }).map((_, i) => {
                // Logic to show pages around current page
                let pageNum = i + 1;
                if (meta.last_page > 5) {
                  if (meta.current_page > 3) {
                    pageNum = meta.current_page - 2 + i;
                    if (pageNum > meta.last_page) pageNum = meta.last_page - 4 + i;
                  }
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setParam("page", String(pageNum))}
                    className={`w-8 h-8 flex items-center justify-center text-sm font-medium rounded-lg transition-colors ${
                      meta.current_page === pageNum
                        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-800"
                        : "text-muted hover:text-text hover:bg-surface-elevated border border-transparent"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setParam("page", String(meta.current_page + 1))}
              disabled={meta.current_page === meta.last_page}
              className="px-3 py-1.5 text-sm font-medium border border-border rounded-lg bg-surface text-text hover:bg-surface-elevated disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
