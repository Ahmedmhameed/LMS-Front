import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { StudentProgressRecord } from '../types';
import { CheckCircle2, AlertTriangle, Search } from 'lucide-react';

interface StudentProgressTableProps {
  courseId: number;
}

export const StudentProgressTable: React.FC<StudentProgressTableProps> = ({ courseId }) => {
  const { token } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const { data: records = [], isLoading: loading } = useQuery({
    queryKey: ['student-progress', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/progress/students`, { token });
      if (res.error) throw new Error(res.error);
      return (res.data || []) as StudentProgressRecord[];
    },
    enabled: !!token && !!courseId,
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const filtered = records.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Student Progress Monitoring</h3>
          <p className="text-xs text-slate-500">Track required module resources, assignment submissions, and quiz attempts.</p>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 absolute start-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search student..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full ps-9 pe-4 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-800 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="bg-surface-elevated border dark:border-border rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4 text-center">Progress %</th>
                <th className="p-4 text-center">Completed / Required</th>
                <th className="p-4">Status</th>
                <th className="p-4">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map(student => {
                const isAtRisk = student.progress_percent < 30.0;
                return (
                  <tr key={student.student_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-semibold text-slate-900">
                      <div>{student.name}</div>
                      <div className="text-[10px] text-slate-400">{student.email}</div>
                    </td>

                    <td className="p-4 min-w-[160px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              student.is_completed
                                ? 'bg-emerald-500'
                                : isAtRisk
                                ? 'bg-amber-500'
                                : 'bg-indigo-600'
                            }`}
                            style={{ width: `${student.progress_percent}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold w-12 text-end">{student.progress_percent}%</span>
                      </div>
                    </td>

                    <td className="p-4 text-center font-mono font-semibold">
                      {student.completed_count} / {student.required_count}
                    </td>

                    <td className="p-4">
                      {student.is_completed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                      ) : isAtRisk ? (
                        <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-bold text-[10px]">
                          <AlertTriangle className="w-3 h-3" /> At Risk
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded font-bold text-[10px]">
                          In Progress
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-slate-500">
                      {student.last_activity_at ? new Date(student.last_activity_at).toLocaleDateString() : 'No activity yet'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
