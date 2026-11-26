import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { Search, X, Filter } from "lucide-react";
import { useUrlState } from "../../hooks/useUrlState";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterDef {
  key: string;
  label: string;
  options: FilterOption[];
}

export interface FilterBarProps {
  filters?: FilterDef[];
  searchPlaceholder?: string;
  searchMaxLength?: number;
  showSearch?: boolean;
}

export function FilterBar({ filters = [], searchPlaceholder, searchMaxLength, showSearch = true }: FilterBarProps) {
  const { t } = useTranslation();
  const { getParam, setParam, clearParams } = useUrlState();
  const [searchTerm, setSearchTerm] = useState(() => getParam("search") ?? "");
  
  useEffect(() => {
    if (!showSearch || searchTerm === getParam("search")) return;

    const timer = setTimeout(() => {
      setParam("search", searchTerm || null);
    }, 300);
    return () => clearTimeout(timer);
  }, [getParam, searchTerm, setParam, showSearch]);

  const hasActiveFilters = Boolean(
    (showSearch && searchTerm) || filters.some((f) => getParam(f.key))
  );

  return (
    <div className="flex flex-col md:flex-row gap-3 mb-6 bg-surface p-3 rounded-xl border border-border shadow-sm">
      {showSearch && (
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            value={searchTerm}
            maxLength={searchMaxLength}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={searchPlaceholder ?? t("admin.search")}
            className="w-full ps-9 pe-4 py-2 bg-canvas border border-border rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-text placeholder-muted"
          />
        </div>
      )}
      
      <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 hide-scrollbar">
        {filters.length > 0 && (
          <div className="flex items-center gap-2 pe-2 border-e border-border md:hidden shrink-0">
            <Filter className="w-4 h-4 text-muted" />
            <span className="text-sm font-medium text-text">{t("ui.filters")}</span>
          </div>
        )}
        
        {filters.map((filter) => {
          const activeValue = getParam(filter.key);
          return (
            <select
              key={filter.key}
              aria-label={filter.label}
              value={activeValue}
              onChange={(e) => setParam(filter.key, e.target.value || null)}
              className={`shrink-0 bg-[position:right_0.5rem_center] rtl:bg-[position:left_0.5rem_center] py-2 ps-3 pe-8 rounded-lg text-sm font-medium border appearance-none bg-canvas transition-colors ${
                activeValue 
                  ? "border-indigo-500/50 bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400" 
                  : "border-border text-text hover:bg-surface-elevated"
              }`}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,

                backgroundRepeat: "no-repeat",
                backgroundSize: "1.5em 1.5em"
              }}
            >
              <option value="">{filter.label}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          );
        })}

        {hasActiveFilters && (
          <button
            onClick={() => {
              setSearchTerm("");
              clearParams();
            }}
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted hover:text-text hover:bg-surface-elevated rounded-lg transition-colors ms-auto"
          >
            <X className="w-4 h-4" />
            {t("ui.clear")}
          </button>
        )}
      </div>
    </div>
  );
}
