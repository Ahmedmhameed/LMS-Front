import { useTranslation } from "react-i18next";
import React from 'react';
import { Search, Plus } from 'lucide-react';

interface ForumSearchProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleSearch: (e: React.FormEvent) => void;
  clearSearch: () => void;
  searching: boolean;
  isTeacher: boolean;
  setShowForumModal: (val: boolean) => void;
}

export const ForumSearch: React.FC<ForumSearchProps> = ({
  searchQuery,
  setSearchQuery,
  handleSearch,
  clearSearch,
  searching,
  isTeacher,
  setShowForumModal,
}) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-3 w-full md:w-auto">
      {/* Discussion Search Form */}
      <form onSubmit={handleSearch} className="flex items-center gap-1 flex-1 md:w-64">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-text-muted absolute start-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t("ui.searchDiscussions")}
            className="w-full ps-9 pe-8 py-2 border border-tone-300 rounded-lg text-xs text-tone-800"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute end-2.5 top-2.5 text-text-muted hover:text-text-muted text-xs"
            >
              ✕
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={searching || !searchQuery.trim()}
          className="px-3 py-2 bg-surface-muted hover:bg-tone-200 text-text-secondary rounded-lg text-xs font-semibold"
        >
          {t("ui.search")}
        </button>
      </form>

      {isTeacher && (
        <button
          onClick={() => setShowForumModal(true)}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition flex-shrink-0"
        >
          <Plus className="w-4 h-4" /> {t("ui.createForum")}
        </button>
      )}
    </div>
  );
};
