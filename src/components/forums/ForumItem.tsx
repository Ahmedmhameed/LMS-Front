import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React from 'react';
import type { Forum } from '../../types';

interface ForumItemProps {
  forum: Forum;
  openForum: (forum: Forum) => void;
}

export const ForumItem: React.FC<ForumItemProps> = ({ forum, openForum }) => {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={() => openForum(forum)}
      className="w-full text-start bg-surface rounded-xl border border-slate-200 p-5 shadow-sm hover:border-indigo-400 transition cursor-pointer flex flex-col justify-between space-y-4"
    >
      <div>
        <h4 className="font-bold text-slate-900 text-lg">{forum.title}</h4>
        <p className="text-xs text-slate-500 line-clamp-2 mt-1">{forum.description || t("ui.generalDiscussionForum")}</p>
      </div>

      <div className="w-full flex justify-between items-center pt-3 border-t border-slate-100 text-xs text-slate-500">
        <span className="font-semibold text-indigo-600">{forum.threads_count} {t("ui.discussionThreads")}</span>
        <span>{t("ui.created") + " "}{formatDate(new Date(forum.created_at))}</span>
      </div>
    </button>
  );
};
