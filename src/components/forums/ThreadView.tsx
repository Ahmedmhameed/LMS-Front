import { formatDate, formatDateTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Pin, Lock, Archive, MessageCircle, User, Trash2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useConfirm } from '../../hooks/useConfirm';
import type { ForumThread, ForumPost, User as UserType } from '../../types';

interface ThreadViewProps {
  thread: ForumThread;
  forumId: number | undefined; // might be undefined if opened from search without forum selected
  onBack: () => void;
  isTeacher: boolean;
  currentUser: UserType | null;
  onThreadUpdated: (updatedThread: ForumThread) => void;
}

export const ThreadView: React.FC<ThreadViewProps> = ({
  thread,
  forumId,
  onBack,
  isTeacher,
  currentUser,
  onThreadUpdated
}) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [replyBody, setReplyBody] = useState('');

  const { data: posts = [] } = useQuery({
    queryKey: ['thread-posts', thread.id],
    queryFn: async () => {
      const res = await callApi('GET', `/threads/${thread.id}/posts`, { token: token! });
      const list = (res.data as { data?: ForumPost[] }).data || (res.data as ForumPost[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!token && !!thread.id,
  });

  const replyMut = useMutation({
    mutationFn: async () => {
      if (!token || !thread || !replyBody.trim()) throw new Error(t("shared.missingData"));
      const res = await callApi('POST', `/threads/${thread.id}/posts`, {
        token,
        body: { body: replyBody },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['thread-posts', thread.id] });
      if (forumId) {
        queryClient.invalidateQueries({ queryKey: ['forum-threads', forumId] });
      }
      setReplyBody('');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handlePostReply = (e: React.FormEvent) => {
    e.preventDefault();
    replyMut.mutate();
  };

  const deletePostMut = useMutation({
    mutationFn: async (post: ForumPost) => {
      const res = await callApi('DELETE', `/posts/${post.id}`, { token: token! });
      if (res.error) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['thread-posts', thread.id] });
      if (forumId) {
        queryClient.invalidateQueries({ queryKey: ['forum-threads', forumId] });
      }
    }
  });

  const handleDeletePost = async (post: ForumPost) => {
    const ok = await confirm({
      title: t("ui.deleteReply"),
      message: t("ui.areYouSureYouWantToDelete4"),
      confirmLabel: t("ui.delete"),
      danger: true
    });
    if (ok) deletePostMut.mutate(post);
  };

  const toggleLockMut = useMutation({
    mutationFn: async () => {
      const res = await callApi('POST', `/threads/${thread.id}/lock`, { token: token! });
      if (res.error) throw new Error(res.error);
    },
    onSuccess: () => {
      if (forumId) queryClient.invalidateQueries({ queryKey: ['forum-threads', forumId] });
      onThreadUpdated({ ...thread, is_locked: !thread.is_locked, status: !thread.is_locked ? 'locked' : 'open' });
    }
  });

  const togglePinMut = useMutation({
    mutationFn: async () => {
      const res = await callApi('POST', `/threads/${thread.id}/pin`, { token: token! });
      if (res.error) throw new Error(res.error);
    },
    onSuccess: () => {
      if (forumId) queryClient.invalidateQueries({ queryKey: ['forum-threads', forumId] });
      onThreadUpdated({ ...thread, is_pinned: !thread.is_pinned });
    }
  });

  const archiveMut = useMutation({
    mutationFn: async () => {
      const res = await callApi('POST', `/threads/${thread.id}/archive`, { token: token! });
      if (res.error) throw new Error(res.error);
    },
    onSuccess: () => {
      if (forumId) queryClient.invalidateQueries({ queryKey: ['forum-threads', forumId] });
      onThreadUpdated({ ...thread, status: 'archived', is_locked: true });
    }
  });

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="text-xs font-semibold text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> {t("ui.backToDiscussions")}
      </button>

      {/* Thread Header */}
      <div className="bg-surface-elevated border dark:border-border rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{thread.title}</h2>
              {thread.is_pinned && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                  <Pin className="w-3 h-3" /> {t("ui.pinned")}
                </span>
              )}
              {thread.is_locked && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                  <Lock className="w-3 h-3" /> {t("ui.locked")}
                </span>
              )}
              {thread.status === 'archived' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                  <Archive className="w-3 h-3" /> {t("ui.archived")}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {t("ui.startedBy") + " "}<span className="font-semibold text-slate-700">{thread.author_name}</span> {t("ui.on")}{' '}
              {formatDate(new Date(thread.created_at))}
            </p>
          </div>

          {isTeacher && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => togglePinMut.mutate()}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1"
              >
                <Pin className="w-3.5 h-3.5" /> {thread.is_pinned ? t("ui.unpin") : t("ui.pin")}
              </button>
              <button
                onClick={() => toggleLockMut.mutate()}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1"
              >
                <Lock className="w-3.5 h-3.5" /> {thread.is_locked ? t("ui.unlock") : t("ui.lock")}
              </button>
              <button
                onClick={() => archiveMut.mutate()}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-1"
              >
                <Archive className="w-3.5 h-3.5" /> {t("ui.archive")}
              </button>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-50 rounded-xl text-sm text-slate-800 leading-relaxed border border-slate-100 whitespace-pre-line">
          {thread.body}
        </div>
      </div>

      {/* Thread Replies */}
      <div className="space-y-4">
        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-indigo-600" /> {t("ui.replies")}{posts.length})
        </h4>

        {posts.map((post: ForumPost) => (
          <div key={post.id} className="bg-surface-elevated border dark:border-border rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" /> {post.author_name}
              </span>
              <div className="flex items-center gap-2">
                <span>{formatDateTime(new Date(post.created_at))}</span>
                {(isTeacher || post.author_id === currentUser?.id) && (
                  <button
                    onClick={() => handleDeletePost(post)}
                    className="text-slate-400 hover:text-red-600 transition"
                    title={t("ui.deleteReply2")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{post.body}</p>
          </div>
        ))}

        {/* Reply Composer */}
        {thread.is_locked || thread.status === 'archived' ? (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs text-center font-medium">
            {t("ui.thisDiscussionThreadIsLockedOrArchived")}
          </div>
        ) : (
          <form onSubmit={handlePostReply} className="bg-surface-elevated border dark:border-border rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <textarea
              rows={3}
              required
              value={replyBody}
              onChange={e => setReplyBody(e.target.value)}
              placeholder={t("ui.typeYourResponseTipUseNameTo")}
              className="w-full p-3 border border-slate-300 rounded-lg text-sm text-slate-800 focus:ring-indigo-500"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={replyMut.isPending || !replyBody.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition"
              >
                <Send className="w-3.5 h-3.5" /> {t("ui.postReply")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
