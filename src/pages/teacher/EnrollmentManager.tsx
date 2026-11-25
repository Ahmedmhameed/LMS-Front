import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../hooks/useConfirm';
import { Users, Plus, Trash2, Loader2, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { useState } from 'react';
import { courseEnrollmentKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';
import { BulkEnrollmentModal } from '../../components/BulkEnrollmentModal';

interface EnrollmentManagerProps {
  courseId: number;
  courseName: string;
}

export function EnrollmentManager({ courseId, courseName }: EnrollmentManagerProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const confirm = useConfirm();
  const [userIdInput, setUserIdInput] = useState('');
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: courseEnrollmentKey(courseId),
    queryFn: async () => {
      const result = await callApi('GET', `/courses/${courseId}`, { token });
      if (result.error) throw new Error(result.error);
      return result;
    },
    enabled: !!courseId,
  });

  const course = data?.data as Record<string, unknown> | undefined;
  const enrolledStudentIds = ((course?.students as unknown[]) ?? []).map((s: unknown) => Number((s as Record<string, unknown>).id));

  const addMutation = useMutation({
    mutationFn: (userId: number) =>
      callApi('POST', `/courses/${courseId}/students`, { token, body: { user_id: userId } }),
    onSuccess: () => {
      setUserIdInput('');
      setAdding(false);
      setError('');
      refetch();
    },
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = Number(userIdInput);
    if (!userId) {
      setError(t("ui.pleaseEnterAValidUserId"));
      return;
    }
    setAdding(true);
    setError('');
    const result = await addMutation.mutateAsync(userId);
    if (result.error) {
      setError(result.error);
      setAdding(false);
    }
  };

  const handleRemove = async (userId: number) => {
    const ok = await confirm({
      title: t("ui.removeStudent"),
      message: `Are you sure you want to remove Student #${userId} from this course?`,
      confirmLabel: t("ui.removeStudent"),
      danger: true,
    });
    if (!ok) return;
    const result = await callApi('DELETE', `/courses/${courseId}/students/${userId}`, { token });
    if (!result.error) {
      refetch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-text">{t("ui.courseEnrollment")}</h3>
          <p className="text-xs text-muted mt-0.5">
            {t("ui.manageActiveStudentRosterFor") + " "}<span className="text-text font-medium">{courseName}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowBulkModal(true)}
            className="border border-border hover:bg-surface-raised"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 me-1.5 text-accent-teal" />
            {t("ui.bulkEnrollCsv")}
          </Button>
          <form onSubmit={handleAdd} className="flex items-center gap-2">
            <input
              type="number"
              value={userIdInput}
              onChange={e => setUserIdInput(e.target.value)}
              placeholder={t("ui.studentUserId")}
              className="w-36 bg-surface border border-border rounded-md px-3 py-1.5 text-xs text-text font-mono focus:outline-none focus:border-primary transition-colors"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={adding}
            >
              {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5 me-1" />}
              {t("ui.addStudent")}
            </Button>
          </form>
        </div>
      </div>

      {showBulkModal && (
        <BulkEnrollmentModal
          courseId={courseId}
          onClose={() => setShowBulkModal(false)}
          onSuccess={() => refetch()}
        />
      )}

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-md text-xs font-mono">
          {error}
        </div>
      )}

      <div className="bg-amber-500/10 border border-amber-500/20 rounded-md p-3.5 text-xs text-amber-300 font-mono flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong>{t("ui.note")}</strong> {t("ui.enrollmentRequiresASpecificStudent") + " "}<code className="bg-surface px-1.5 py-0.5 rounded text-text">user_id</code>{t("ui.obtainTheIdFromTheAdminDirectory")}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : enrolledStudentIds.length === 0 ? (
        <Panel variant="bordered" className="p-8 text-center bg-surface-elevated">
          <Users className="w-8 h-8 text-disabled mx-auto mb-2" />
          <p className="text-xs text-muted">{t("ui.noStudentsEnrolledInThisCourseYet")}</p>
        </Panel>
      ) : (
        <div className="space-y-2">
          {enrolledStudentIds.map(studentId => (
            <Panel
              key={studentId}
              variant="bordered"
              className="p-3 bg-surface-elevated flex items-center justify-between border-border"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-mono font-medium text-text">{t("ui.studentId")}{studentId}</p>
                  <p className="text-[10px] font-mono text-accent-teal">{t("ui.enrolledMember")}</p>
                </div>
              </div>
              <button
                onClick={() => handleRemove(studentId)}
                className="p-2 text-muted hover:text-rose-400 transition-colors rounded-md hover:bg-rose-500/10"
                title={t("ui.removeStudent2")}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}

