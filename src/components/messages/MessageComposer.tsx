import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { Send, ShieldAlert } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

interface MessageComposerProps {
  conversationId: number;
}

export const MessageComposer: React.FC<MessageComposerProps> = ({ conversationId }) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [newMessageBody, setNewMessageBody] = useState('');
  const [isBlockedState, setIsBlockedState] = useState(false);

  const sendMsgMut = useMutation({
    mutationFn: async () => {
      if (!token || !conversationId || !newMessageBody.trim()) throw new Error(t("communication.missingData"));
      const res = await callApi('POST', `/conversations/${conversationId}/messages`, {
        token,
        body: { body: newMessageBody },
      });
      if (res.status === 403) {
        setIsBlockedState(true);
        throw new Error(res.message || t("communication.blocked"));
      }
      if (res.status === 429) throw new Error(t("communication.rateLimit"));
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversation-messages', conversationId] });
      setNewMessageBody('');
      setIsBlockedState(false);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    sendMsgMut.mutate();
  };

  if (isBlockedState) {
    return (
      <div className="p-4 border-t border-tone-100 dark:border-border text-center text-xs font-medium text-danger-600 dark:text-danger-400 bg-danger-50/50 dark:bg-danger-950/20 rounded-b-2xl flex items-center justify-center gap-2">
        <ShieldAlert className="w-4 h-4" /> {t("ui.messagingBetweenTheseUsersIsBlocked")}
      </div>
    );
  }

  return (
    <form onSubmit={handleSendMessage} className="p-4 border-t border-tone-100 dark:border-border flex gap-2">
      <input
        type="text"
        required
        value={newMessageBody}
        onChange={e => setNewMessageBody(e.target.value)}
        placeholder={t("ui.typeAnAcademicMessage")}
        aria-label={t("ui.messageTextInput")}
        className="flex-1 p-2.5 border border-tone-300 dark:border-border rounded-xl text-xs text-text bg-surface-active focus:ring-2 focus:ring-focus focus:border-brand-500"
      />
      <button
        type="submit"
        disabled={sendMsgMut.isPending || !newMessageBody.trim()}
        className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition"
      >
        <Send className="w-3.5 h-3.5" /> {t("ui.send")}
      </button>
    </form>
  );
};
