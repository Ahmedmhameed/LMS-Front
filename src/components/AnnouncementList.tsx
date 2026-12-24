import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { Announcement } from '../types';
import { Megaphone, Plus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface AnnouncementListProps {
  courseId: number;
  isTeacher: boolean;
}

export const AnnouncementList: React.FC<AnnouncementListProps> = ({ courseId, isTeacher }) => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<'published' | 'draft'>('draft');
  const [showModal, setShowModal] = useState(false);

  const { data: announcements = [], isLoading: loading } = useQuery({
    queryKey: ['announcements', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/announcements`, { token });
      if (res.error) throw new Error(res.error);
      return (res.data || []) as Announcement[];
    },
    enabled: !!courseId && !!token,
  });

  const createMut = useMutation({
    mutationFn: async () => {
      if (!token || !title.trim() || !body.trim()) throw new Error('Missing data');
      const res = await callApi('POST', `/courses/${courseId}/announcements`, {
        token,
        body: { title, body, status },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements', courseId] });
      setShowModal(false);
      setTitle('');
      setBody('');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMut.mutate();
  };

  const markReadMut = useMutation({
    mutationFn: async (announcementId: number) => {
      const res = await callApi('POST', `/announcements/${announcementId}/read`, { token: token! });
      if (res.error) throw new Error(res.error);
      return announcementId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements', courseId] });
    },
  });

  const handleMarkAsRead = (announcementId: number) => {
    markReadMut.mutate(announcementId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-surface-elevated p-5 rounded-xl border border-border shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-50 dark:bg-brand-500/20 text-action-link dark:text-action-link rounded-lg">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-text text-lg">Course Announcements</h3>
            <p className="text-xs text-muted">Important notices and updates from your course instructor.</p>
          </div>
        </div>

        {isTeacher && (
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> New Announcement
          </button>
        )}
      </div>

      {announcements.length === 0 ? (
        <div className="text-center p-12 bg-surface rounded-xl border border-dashed border-tone-300 dark:border-border">
          <Megaphone className="w-10 h-10 text-text-secondary dark:text-text-muted mx-auto mb-2" />
          <p className="text-muted font-medium text-sm">No announcements published yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map(ann => (
            <div
              key={ann.id}
              className={`bg-surface rounded-xl border p-5 shadow-sm transition space-y-3 ${
                !ann.is_read && !isTeacher ? 'border-brand-300 dark:border-brand-500/50 bg-brand-50/20 dark:bg-brand-500/10' : 'border-border'
              }`}
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-text text-base">{ann.title}</h4>
                    {!ann.is_read && !isTeacher && (
                      <span className="px-2 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                        NEW
                      </span>
                    )}
                    {isTeacher && (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        ann.status === 'published' ? 'bg-success-100 dark:bg-success-500/20 text-success-800 dark:text-success-400' : 'bg-surface-active text-muted'
                      }`}>
                        {ann.status}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-muted dark:text-muted mt-1 flex items-center gap-2">
                    <span>By {ann.author_name}</span>
                    <span>•</span>
                    <span>{new Date(ann.published_at || ann.created_at).toLocaleDateString()}</span>
                  </p>
                </div>

                {!ann.is_read && !isTeacher && (
                  <button
                    onClick={() => handleMarkAsRead(ann.id)}
                    className="text-xs text-action-link dark:text-action-link font-medium hover:underline flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Read
                  </button>
                )}
              </div>

              <div className="text-sm text-secondary leading-relaxed whitespace-pre-line border-t border-tone-100 dark:border-border pt-3">
                {ann.body}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Announcement Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-surface-elevated border dark:border-border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-text">Publish Announcement</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-text-secondary block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Schedule Change for Week 5"
                  className="w-full p-2.5 border border-tone-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-secondary block mb-1">Announcement Body</label>
                <textarea
                  rows={5}
                  required
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  placeholder="Type your message to enrolled students..."
                  className="w-full p-2.5 border border-tone-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-secondary block mb-1">Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as 'published' | 'draft')}
                  className="w-full p-2.5 border border-tone-300 rounded-lg text-sm"
                >
                  <option value="published">Publish Immediately</option>
                  <option value="draft">Save as Draft</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-tone-100">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-tone-300 text-text-muted rounded-lg text-xs font-medium hover:bg-surface-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMut.isPending}
                className="px-5 py-2 bg-brand-600 text-white rounded-lg text-xs font-medium hover:bg-brand-700 disabled:opacity-50"
              >
                {createMut.isPending ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
