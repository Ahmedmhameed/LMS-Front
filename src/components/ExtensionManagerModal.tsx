import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { AssignmentExtension, Group, User } from '../types';
import { Clock, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

interface ExtensionManagerModalProps {
  assignmentId: number;
  courseId: number;
  onClose: () => void;
}

export const ExtensionManagerModal: React.FC<ExtensionManagerModalProps> = ({
  assignmentId,
  courseId,
  onClose,
}) => {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [targetType, setTargetType] = useState<'student' | 'group'>('student');
  const [targetId, setTargetId] = useState('');
  const [extendedDueAt, setExtendedDueAt] = useState('');
  const [reason, setReason] = useState('');

  const { data: extensions = [], isLoading: loadingExts } = useQuery({
    queryKey: ['extensions', assignmentId],
    queryFn: async () => {
      const extRes = await callApi('GET', `/assignments/${assignmentId}/extensions`, { token });
      if (extRes.error) throw new Error(extRes.error);
      return (extRes.data || []) as AssignmentExtension[];
    },
    enabled: !!token && !!assignmentId,
  });

  const { data: groups = [], isLoading: loadingGroups } = useQuery({
    queryKey: ['groups', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/groups`, { token });
      if (res.error) throw new Error(res.error);
      return (res.data || []) as Group[];
    },
    enabled: !!token && !!courseId,
  });

  const { data: students = [], isLoading: loadingStudents } = useQuery({
    queryKey: ['course-students', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}`, { token });
      if (res.error) throw new Error(res.error);
      const data = res.data as { students?: User[] };
      return data?.students || [];
    },
    enabled: !!token && !!courseId,
  });

  const loading = loadingExts || loadingGroups || loadingStudents;

  

  const grantMut = useMutation({
    mutationFn: async () => {
      if (!token || !targetId || !extendedDueAt) throw new Error('Missing data');
      const body: Record<string, unknown> = {
        extended_due_at: extendedDueAt,
        reason,
      };

      if (targetType === 'student') {
        body.student_id = Number(targetId);
      } else {
        body.group_id = Number(targetId);
      }

      const res = await callApi('POST', `/assignments/${assignmentId}/extensions`, {
        token,
        body,
      });

      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extensions', assignmentId] });
      setTargetId('');
      setExtendedDueAt('');
      setReason('');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleGrant = (e: React.FormEvent) => {
    e.preventDefault();
    grantMut.mutate();
  };

  const deleteMut = useMutation({
    mutationFn: async (extensionId: number) => {
      const res = await callApi('DELETE', `/extensions/${extensionId}`, { token: token! });
      if (res.error) throw new Error(res.error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['extensions', assignmentId] }),
  });

  const handleDelete = (extensionId: number) => deleteMut.mutate(extensionId);

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-action-link" />
            <h3 className="text-lg font-bold text-text">
              Deadline Extensions Manager
            </h3>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-muted">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
          </div>
        ) : (
          <div className="overflow-y-auto space-y-4 pe-1 flex-1">
            {/* Form */}
            <form onSubmit={handleGrant} className="p-4 bg-surface-elevated/40 rounded-xl border border-border space-y-3">
              <h4 className="font-bold text-xs text-text uppercase tracking-wider">Grant Extension</h4>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={targetType}
                  onChange={e => {
                    setTargetType(e.target.value as 'student' | 'group');
                    setTargetId('');
                  }}
                  className="p-2 border border-border-strong rounded-lg text-xs bg-surface text-text"
                >
                  <option value="student">Individual Student</option>
                  <option value="group">Student Group</option>
                </select>

                <select
                  required
                  value={targetId}
                  onChange={e => setTargetId(e.target.value)}
                  className="p-2 border border-border-strong rounded-lg text-xs bg-surface text-text"
                >
                  <option value="">Select target...</option>
                  {targetType === 'student'
                    ? students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                    : groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-secondary block mb-1">Extended Due Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={extendedDueAt}
                  onChange={e => setExtendedDueAt(e.target.value)}
                  className="w-full p-2 border border-border-strong rounded-lg text-xs bg-surface text-text"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder="Reason for extension (e.g. Medical exemption)..."
                  className="w-full p-2 border border-border-strong rounded-lg text-xs bg-surface text-text"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={grantMut.isPending || !targetId || !extendedDueAt}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" /> Grant Extension
                </button>
              </div>
            </form>

            {/* Active extensions list */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs text-text-muted uppercase">Active Extensions ({extensions.length})</h4>
              {extensions.length === 0 ? (
                <p className="text-xs text-text-muted italic">No extensions granted for this assignment.</p>
              ) : (
                extensions.map(ext => (
                  <div key={ext.id} className="p-3 bg-surface rounded-lg border border-border flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-text block">
                        {ext.student_name ? `Student: ${ext.student_name}` : `Group: ${ext.group_name}`}
                      </span>
                      <span className="text-[11px] text-action-link font-mono">
                        Extended to: {new Date(ext.extended_due_at).toLocaleString()}
                      </span>
                      {ext.reason && <p className="text-[10px] text-text-muted mt-0.5">{ext.reason}</p>}
                    </div>

                    <button
                      onClick={() => handleDelete(ext.id)}
                      className="p-1 text-text-muted hover:text-danger-600 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
