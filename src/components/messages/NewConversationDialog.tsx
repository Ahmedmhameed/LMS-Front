import { useTranslation } from "react-i18next";
import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { messagingUserSearchKey } from '../../api/queryKeys';
import { toast } from 'sonner';
import { Search, UserCheck, Loader2, X } from 'lucide-react';
import type { Conversation, MessagingSearchUser } from '../../types';

interface NewConversationDialogProps {
  courseId?: number;
  onClose: () => void;
  onSuccess: (conv: Conversation) => void;
}

export const NewConversationDialog: React.FC<NewConversationDialogProps> = ({ courseId, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedRecipient, setSelectedRecipient] = useState<MessagingSearchUser | null>(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const { data: searchResults = [], isLoading: searching } = useQuery({
    queryKey: messagingUserSearchKey(debouncedQuery),
    queryFn: async () => {
      if (!debouncedQuery) return [];
      const res = await callApi('GET', `/users/search?q=${encodeURIComponent(debouncedQuery)}&per_page=15`, { token });
      if (res.error) throw new Error(res.error);
      const list = (res.data as { data?: MessagingSearchUser[] })?.data || (res.data as MessagingSearchUser[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!token && debouncedQuery.length >= 1,
  });

  const startConvMut = useMutation({
    mutationFn: async () => {
      if (!token || !selectedRecipient) throw new Error(t("communication.selectRecipient"));
      const res = await callApi('POST', '/conversations', {
        token,
        body: {
          recipient_id: selectedRecipient.id,
          course_id: courseId,
        },
      });
      if (res.status === 403) {
        throw new Error(res.message || t("ui.messagingBetweenTheseUsersIsBlocked"));
      }
      if (res.error) throw new Error(res.error);
      return (res.data as { data?: Conversation })?.data || (res.data as Conversation);
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      onSuccess(created);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleStartConversation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecipient) {
      toast.error(t("ui.pleaseSelectAUserToMessage"));
      return;
    }
    startConvMut.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form onSubmit={handleStartConversation} className="bg-surface-elevated border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-bold text-text">{t("ui.startDirectMessage")}</h4>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <label className="text-xs font-semibold text-secondary block mb-1.5">
            {t("ui.searchPersonNameOrEmail")}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                if (selectedRecipient) setSelectedRecipient(null);
              }}
              placeholder={t("ui.searchByNameOrEmail")}
              aria-label={t("ui.searchPeopleByNameOrEmail")}
              className="w-full ps-9 pe-9 p-2.5 border border-slate-300 dark:border-border rounded-xl text-xs bg-surface-active dark:text-text focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
            {searching && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin absolute end-3 top-3" />}
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
            {t("ui.searchEligibleUsersSharingYourEnrolledCourses")}
          </p>
        </div>

        {/* Selected User Badge */}
        {selectedRecipient && (
          <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <div>
                <div className="text-xs font-bold text-text">{selectedRecipient.name}</div>
                <div className="text-[11px] text-muted">{selectedRecipient.email}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedRecipient(null)}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {t("ui.change")}
            </button>
          </div>
        )}

        {/* Search Results Dropdown */}
        {!selectedRecipient && debouncedQuery.length >= 1 && (
          <div className="border border-border rounded-xl max-h-48 overflow-y-auto bg-surface-active divide-y divide-slate-100 dark:divide-border">
            {searching ? (
              <div className="p-4 text-center text-xs text-slate-400">{t("ui.searching")}</div>
            ) : searchResults.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">{t("ui.noMessagingEligibleUsersFound")}</div>
            ) : (
              searchResults.map(user => (
                <button
                  type="button"
                  key={user.id}
                  onClick={() => setSelectedRecipient(user)}
                  className="w-full text-start p-3 hover:bg-slate-50 dark:hover:bg-surface-hover flex items-center justify-between transition cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-semibold text-text">{user.name}</div>
                    <div className="text-[11px] text-muted">{user.email}</div>
                  </div>
                  <span className="text-[10px] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium px-2 py-0.5 rounded-full">
                    {t("ui.select2")}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 border border-slate-300 dark:border-border text-slate-600 dark:text-slate-300 hover:bg-surface-hover rounded-xl text-xs font-medium"
          >
            {t("ui.cancel")}
          </button>
          <button
            type="submit"
            disabled={!selectedRecipient || startConvMut.isPending}
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {startConvMut.isPending ? t("ui.starting") : t("ui.startChat")}
          </button>
        </div>
      </form>
    </div>
  );
};
