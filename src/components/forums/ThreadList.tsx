import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React from 'react';
import { MessageSquare, Pin, Lock, MessageCircle } from 'lucide-react';
import type { ForumThread } from '../../types';

interface ThreadListProps {
  threadList: ForumThread[];
  openThread: (thread: ForumThread) => void;
}

export const ThreadList: React.FC<ThreadListProps> = ({ threadList, openThread }) => {
  const { t } = useTranslation();
  if (threadList.length === 0) {
    return (
      <div className="text-center p-12 bg-surface rounded-xl border border-dashed border-slate-300">
        <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <p className="text-slate-600 font-medium text-sm">{t("ui.noDiscussionThreadsFound")}</p>
      </div>
    );
  }

  return (
    <div className="bg-surface-elevated border dark:border-border rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="divide-y divide-slate-100">
        {threadList.map(thread => (
          <div
            key={thread.id}
            onClick={() => openThread(thread)}
            className="p-4 hover:bg-slate-50 transition cursor-pointer flex justify-between items-center"
          >
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm">{thread.title}</h4>
                {thread.is_pinned && <Pin className="w-3.5 h-3.5 text-indigo-600" />}
                {thread.is_locked && <Lock className="w-3.5 h-3.5 text-amber-600" />}
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">{thread.body}</p>
              <div className="text-[11px] text-slate-400">
                {t("ui.by2") + " "}{thread.author_name} • {formatDate(new Date(thread.created_at))}
              </div>
            </div>

            <div className="text-end">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 px-2.5 py-1 bg-slate-100 rounded-lg">
                <MessageCircle className="w-3.5 h-3.5 text-indigo-600" /> {thread.posts_count}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
