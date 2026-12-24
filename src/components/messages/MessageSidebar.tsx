import { useTranslation } from "react-i18next";
import React from 'react';
import type { Conversation, User } from '../../types';

interface MessageSidebarProps {
  conversations: Conversation[];
  loading: boolean;
  selectedConversationId?: number;
  onSelectConversation: (conv: Conversation) => void;
  currentUser: User | null;
}

export const MessageSidebar: React.FC<MessageSidebarProps> = ({
  conversations,
  loading,
  selectedConversationId,
  onSelectConversation,
  currentUser,
}) => {
  const { t } = useTranslation();
  return (
    <div className="w-1/3 border-e border-tone-100 dark:border-border overflow-y-auto p-3 space-y-2 bg-surface-muted/50 dark:bg-surface-active/20">
      {loading ? (
        <div className="p-4 text-center text-xs text-text-muted dark:text-muted">{t("ui.loadingMessages")}</div>
      ) : conversations.length === 0 ? (
        <div className="p-6 text-center text-xs text-muted">
          {t("ui.noActiveMessagesYetStartAConversation")}
        </div>
      ) : (
        conversations.map(conv => {
          const other = conv.participants?.find(p => p.user_id !== currentUser?.id)?.user;
          const isSelected = selectedConversationId === conv.id;

          return (
            <button
              type="button"
              key={conv.id}
              onClick={() => onSelectConversation(conv)}
              className={`w-full text-start p-3 rounded-xl cursor-pointer transition flex items-center gap-3 border ${
                isSelected
                  ? 'bg-brand-50 dark:bg-brand-500/10 border-brand-200 dark:border-brand-500/30 text-brand-900 dark:text-brand-100 shadow-sm'
                  : 'bg-surface border-border hover:border-border-strong text-text-secondary dark:text-tone-200'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-500/20 text-action-link dark:text-brand-300 font-bold flex items-center justify-center text-xs flex-shrink-0">
                {other?.name?.[0]?.toUpperCase() || 'U'}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-xs text-text truncate">
                  {other?.name || conv.title || t("ui.academicConversation")}
                </div>
                <div className="text-[11px] text-muted truncate">
                  {conv.messages?.[0]?.body || t("ui.clickToViewConversation")}
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
};
