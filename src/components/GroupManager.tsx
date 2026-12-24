import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { Group, User } from '../types';
import { Users, Plus, UserPlus, UserMinus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useConfirm } from '../hooks/useConfirm';

interface GroupManagerProps {
  courseId: number;
  isTeacher: boolean;
}

export const GroupManager: React.FC<GroupManagerProps> = ({ courseId, isTeacher }) => {
  const confirm = useConfirm();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [selectedStudentMap, setSelectedStudentMap] = useState<Record<number, string>>({});
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [showModal, setShowModal] = useState(false);
  
  const { data: groups = [], isLoading: loadingGroups } = useQuery({
    queryKey: ['groups', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/groups`, { token });
      if (res.error) throw new Error(res.error);
      return (res.data || []) as Group[];
    },
    enabled: !!courseId && !!token,
  });

  const { data: courseStudents = [], isLoading: loadingStudents } = useQuery({
    queryKey: ['course-students', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}`, { token });
      if (res.error) throw new Error(res.error);
      const data = res.data as { students?: User[] };
      return data?.students || [];
    },
    enabled: !!courseId && !!token && isTeacher,
  });

  const loading = loadingGroups || (isTeacher && loadingStudents);

  const createGroupMut = useMutation({
    mutationFn: async () => {
      if (!token || !name.trim()) throw new Error('Missing name');
      const res = await callApi('POST', `/courses/${courseId}/groups`, {
        token,
        body: { name, description },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', courseId] });
      setShowModal(false);
      setName('');
      setDescription('');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    createGroupMut.mutate();
  };

  const deleteGroupMut = useMutation({
    mutationFn: async (groupId: number) => {
      const res = await callApi('DELETE', `/groups/${groupId}`, { token: token! });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups', courseId] }),
  });

  const handleDeleteGroup = async (groupId: number) => {
    const ok = await confirm({
      title: 'Delete Group',
      message: 'Are you sure you want to delete this group?',
      confirmLabel: 'Delete',
      danger: true
    });
    if (ok) deleteGroupMut.mutate(groupId);
  };

  const addMemberMut = useMutation({
    mutationFn: async (groupId: number) => {
      const userIdStr = selectedStudentMap[groupId];
      if (!token || !userIdStr) throw new Error('Missing student selection');
      const res = await callApi('POST', `/groups/${groupId}/members`, {
        token,
        body: { user_id: Number(userIdStr) },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups', courseId] }),
    onError: (err: Error) => toast.error(err.message),
  });

  const handleAddMember = (groupId: number) => addMemberMut.mutate(groupId);

  const removeMemberMut = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: number; userId: number }) => {
      const res = await callApi('DELETE', `/groups/${groupId}/members/${userId}`, { token: token! });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups', courseId] }),
  });

  const handleRemoveMember = (groupId: number, userId: number) => removeMemberMut.mutate({ groupId, userId });



  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-surface p-5 rounded-xl border border-tone-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-50 text-action-link rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-text text-lg">Course Student Groups</h3>
            <p className="text-xs text-text-muted">Collaborative study teams and group assignment sets.</p>
          </div>
        </div>

        {isTeacher && (
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Create Student Group
          </button>
        )}
      </div>

      {groups.length === 0 ? (
        <div className="text-center p-12 bg-surface rounded-xl border border-dashed border-tone-300">
          <Users className="w-10 h-10 text-text-secondary mx-auto mb-2" />
          <p className="text-text-muted font-medium text-sm">No student groups created for this course yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map(grp => (
            <div key={grp.id} className="bg-surface-elevated border dark:border-border rounded-2xl border border-tone-200 p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-text text-lg">{grp.name}</h4>
                  <p className="text-xs text-text-muted">{grp.description || 'Student collaborative team'}</p>
                </div>

                {isTeacher && (
                  <button
                    onClick={() => handleDeleteGroup(grp.id)}
                    className="p-1.5 text-text-muted hover:text-danger-600 rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Members stream */}
              <div className="space-y-2 border-t border-tone-100 pt-3">
                <div className="flex justify-between items-center text-xs text-text-muted font-semibold">
                  <span>Group Members ({grp.members?.length || 0})</span>
                </div>

                {grp.members && grp.members.length > 0 ? (
                  <div className="space-y-1.5">
                    {grp.members.map(m => (
                      <div key={m.id} className="flex justify-between items-center p-2 bg-surface-muted rounded-lg text-xs">
                        <div>
                          <span className="font-bold text-tone-800 block">{m.name}</span>
                          <span className="text-[10px] text-text-muted">{m.email}</span>
                        </div>
                        {isTeacher && (
                          <button
                            onClick={() => handleRemoveMember(grp.id, m.id)}
                            className="text-text-muted hover:text-danger-500"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted italic">No members assigned yet.</p>
                )}
              </div>

              {/* Add member for teacher */}
              {isTeacher && (
                <div className="flex items-center gap-2 pt-2 border-t border-tone-100">
                  <select
                    value={selectedStudentMap[grp.id] || ''}
                    onChange={e => setSelectedStudentMap(prev => ({ ...prev, [grp.id]: e.target.value }))}
                    className="flex-1 p-2 border border-tone-300 rounded-lg text-xs"
                  >
                    <option value="">Select student to add...</option>
                    {courseStudents.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAddMember(grp.id)}
                    disabled={!selectedStudentMap[grp.id]}
                    className="px-3 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateGroup} className="bg-surface-elevated border dark:border-border rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-text">Create Course Group</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-text-secondary block mb-1">Group Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Group Alpha, Team 1"
                  className="w-full p-2.5 border border-tone-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-secondary block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Group focus or member instructions..."
                  className="w-full p-2.5 border border-tone-300 rounded-lg text-sm"
                />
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
                disabled={createGroupMut.isPending}
                className="px-5 py-2 bg-brand-600 text-white rounded-lg text-xs font-medium hover:bg-brand-700 disabled:opacity-50"
              >
                {createGroupMut.isPending ? 'Creating...' : 'Create Group'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
