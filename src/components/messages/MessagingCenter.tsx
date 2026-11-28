import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../api/client';
import type { Conversation, Message } from '../../types';
import { MessageSquare, X, Plus } from 'lucide-react';

import { MessageSidebar } from './MessageSidebar';
import { MessageThread } from './MessageThread';
import { MessageComposer } from './MessageComposer';
import { NewConversationDialog } from './NewConversationDialog';

interface MessagingCenterProps {
  isOpen: boolean;
  onClose: () => void;
  courseId?: number;
}

export const MessagingCenter: React.FC<MessagingCenterProps> = ({ isOpen, onClose, courseId }) => {
  const { t } = useTranslation();
  const { token, user: currentUser } = useAuth();

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const { data: conversations = [], isLoading: loading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const res = await callApi('GET', '/conversations', { token });
      if (res.error) throw new Error(res.error);
      const list = (res.data as { data?: Conversation[] }).data || (res.data as Conversation[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!token && isOpen,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['conversation-messages', selectedConversation?.id],
    queryFn: async () => {
      const res = await callApi('GET', `/conversations/${selectedConversation!.id}/messages`, { token });
      if (res.error) throw new Error(res.error);
      const list = (res.data as { data?: Message[] }).data || (res.data as Message[]);
      return Array.isArray(list) ? [...list].reverse() : [];
    },
    enabled: !!token && !!selectedConversation && isOpen,
  });

  const markReadMut = useMutation({
    mutationFn: async (convId: number) => {
      await callApi('POST', `/conversations/${convId}/read`, { token: token! });
    },
  });

  const selectConversation = (conv: Conversation) => {
    setSelectedConversation(conv);
    if (token) markReadMut.mutate(conv.id);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl max-w-4xl w-full h-[650px] shadow-2xl flex flex-col overflow-hidden border border-border">
        {/* Header */}
        <div className="px-6 py-4 border-b border-tone-100 dark:border-border flex justify-between items-center bg-surface-muted dark:bg-surface-elevated">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-action-link" />
            <h3 className="font-bold text-text text-lg">{t("ui.academicMessages")}</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNewModal(true)}
              className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition"
            >
              <Plus className="w-3.5 h-3.5" /> {t("ui.newDirectMessage")}
            </button>
            <button
              onClick={onClose}
              className="p-1 text-text-muted dark:text-text-muted hover:text-text-muted dark:hover:text-text-secondary rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Conversation List Sidebar */}
          <MessageSidebar
            conversations={conversations}
            loading={loading}
            selectedConversationId={selectedConversation?.id}
            onSelectConversation={selectConversation}
            currentUser={currentUser}
          />

          {/* Active Conversation Detail */}
          <div className="flex-1 flex flex-col bg-surface">
            {selectedConversation ? (
              <>
                <MessageThread
                  selectedConversation={selectedConversation}
                  messages={messages}
                  messagesLoading={messagesLoading}
                  currentUser={currentUser}
                />
                <MessageComposer conversationId={selectedConversation.id} />
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-text-muted dark:text-muted text-xs p-8 flex-col gap-2">
                <MessageSquare className="w-10 h-10 text-text-secondary dark:text-text-secondary" />
                {t("ui.selectAConversationFromTheListOr")}
              </div>
            )}
          </div>
        </div>
      </div>

      {showNewModal && (
        <NewConversationDialog
          courseId={courseId}
          onClose={() => setShowNewModal(false)}
          onSuccess={(conv) => {
            setShowNewModal(false);
            selectConversation(conv);
          }}
        />
      )}
    </div>
  );
};
