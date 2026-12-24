import { formatTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { User as UserIcon, ShieldAlert, ShieldCheck, MoreVertical } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import type { Conversation, Message, User } from '../../types';

interface MessageThreadProps {
  selectedConversation: Conversation;
  messages: Message[];
  messagesLoading: boolean;
  currentUser: User | null;
  onBlockStateChange?: (isBlocked: boolean) => void;
}

export const MessageThread: React.FC<MessageThreadProps> = ({
  selectedConversation,
  messages,
  messagesLoading,
  currentUser,
}) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [showMenu, setShowMenu] = useState(false);
  const [showConfirmBlock, setShowConfirmBlock] = useState(false);
  const [isBlockedLocal, setIsBlockedLocal] = useState(false);

  const otherParticipant = selectedConversation.participants?.find(p => p.user_id !== currentUser?.id)?.user;

  const blockMut = useMutation({
    mutationFn: async () => {
      if (!token || !otherParticipant) throw new Error(t("communication.missingUser"));
      const res = await callApi('POST', `/users/${otherParticipant.id}/block`, { token });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      setIsBlockedLocal(true);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['messaging-user-search'] });
      toast.success(t("communication.userBlocked", { name: otherParticipant?.name || t("ui.user") }));
      setShowConfirmBlock(false);
      setShowMenu(false);
    },
    onError: (err: Error) => {
      toast.error(t("communication.blockFailed", { message: err.message }));
    },
  });

  const unblockMut = useMutation({
    mutationFn: async () => {
      if (!token || !otherParticipant) throw new Error(t("communication.missingUser"));
      const res = await callApi('DELETE', `/users/${otherParticipant.id}/block`, { token });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      setIsBlockedLocal(false);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['messaging-user-search'] });
      toast.success(t("communication.userUnblocked", { name: otherParticipant?.name || t("ui.user") }));
      setShowMenu(false);
    },
    onError: (err: Error) => {
      toast.error(t("communication.unblockFailed", { message: err.message }));
    },
  });

  return (
    <>
      {/* Active Header */}
      <div className="p-4 border-b border-tone-100 dark:border-border flex items-center justify-between bg-surface-muted/30 dark:bg-surface/50 relative">
        <div className="flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-action-link" />
          <div>
            <span className="font-bold text-sm text-text">
              {otherParticipant?.name || selectedConversation.title || t("ui.directMessage")}
            </span>
            {otherParticipant?.email && (
              <span className="text-[11px] text-text-muted dark:text-text-muted block">
                {otherParticipant.email}
              </span>
            )}
          </div>
        </div>

        {/* Action Menu for Direct Messages */}
        {selectedConversation.type === 'direct' && otherParticipant && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 text-text-muted hover:text-text-muted dark:hover:text-tone-200 rounded-lg transition"
              aria-label={t("ui.conversationActionsMenu")}
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div className="absolute end-0 top-8 w-44 bg-surface-elevated border border-border rounded-xl shadow-xl z-20 py-1">
                {!isBlockedLocal ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      setShowConfirmBlock(true);
                    }}
                    className="w-full text-start px-3 py-2 text-xs font-medium text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-950/20 flex items-center gap-2"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" /> {t("ui.blockUser")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => unblockMut.mutate()}
                    disabled={unblockMut.isPending}
                    className="w-full text-start px-3 py-2 text-xs font-medium text-success-600 dark:text-success-400 hover:bg-success-50 dark:hover:bg-success-950/20 flex items-center gap-2"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> {t("ui.unblockUser")}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messagesLoading ? (
          <div className="text-center text-xs text-text-muted dark:text-muted p-8">{t("ui.loadingMessages")}</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-xs text-text-muted dark:text-muted p-8">{t("ui.noMessagesInThisConversationYet")}</div>
        ) : (
          messages.map(msg => {
            const isMe = msg.sender_id === currentUser?.id;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="text-[10px] text-text-muted dark:text-text-muted mb-0.5 px-1">
                  {msg.sender?.name || (isMe ? t("ui.you") : t("ui.participant"))} •{' '}
                  {formatTime(new Date(msg.created_at), { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div
                  className={`p-3 rounded-2xl text-xs max-w-md leading-relaxed whitespace-pre-line shadow-sm ${
                    isMe
                      ? 'bg-brand-600 text-white rounded-br-none'
                      : 'bg-surface-muted dark:bg-surface-active text-text rounded-bl-none border border-border'
                  }`}
                >
                  {msg.body}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Block Confirmation Modal */}
      {showConfirmBlock && (
        <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-danger-600 dark:text-danger-400">
              <ShieldAlert className="w-6 h-6" />
              <h4 className="text-base font-bold text-text">{t("ui.block") + " "}{otherParticipant?.name}?</h4>
            </div>

            <p className="text-xs text-text-muted dark:text-text-secondary leading-relaxed">
              {t("ui.areYouSureYouWantToBlock") + " "}<strong>{otherParticipant?.name}</strong>{t("ui.theyWillNoLongerBeAbleTo")}
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-tone-100 dark:border-border">
              <button
                type="button"
                onClick={() => setShowConfirmBlock(false)}
                className="px-3.5 py-1.5 border border-tone-300 dark:border-border text-text-muted dark:text-text-secondary hover:bg-surface-hover rounded-xl text-xs font-medium"
              >
                {t("ui.cancel")}
              </button>
              <button
                type="button"
                onClick={() => blockMut.mutate()}
                disabled={blockMut.isPending}
                className="px-4 py-1.5 bg-danger-600 text-white rounded-xl text-xs font-semibold hover:bg-danger-700 disabled:opacity-50 transition"
              >
                {blockMut.isPending ? t("ui.blocking") : t("ui.blockUser")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
