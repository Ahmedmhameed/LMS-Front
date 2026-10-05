import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { courseAssignmentsKey } from '../../api/queryKeys';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

interface PublishButtonProps {
  assignmentId: number;
  courseId: number;
  currentStatus: string;
}

export function PublishButton({ assignmentId, courseId, currentStatus }: PublishButtonProps) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const publishMutation = useMutation({
    mutationFn: () => callApi('POST', `/assignments/${assignmentId}/publish`, { token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseAssignmentsKey(courseId) });
      setConfirmOpen(false);
    },
  });

  if (currentStatus === 'published') {
    return (
      <span className="flex items-center gap-2 text-green-400 text-sm font-medium">
        <CheckCircle2 className="w-4 h-4" />
        Published
      </span>
    );
  }

  return (
    <>
      <button
        onClick={() => setConfirmOpen(true)}
        className="flex items-center gap-2 bg-confirmed-green opacity-90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        <CheckCircle2 className="w-4 h-4" />
        Publish Assignment
      </button>

      {confirmOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface-elevated border border-border rounded-xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
              <h3 className="text-lg font-semibold text-text">Publish Assignment?</h3>
            </div>
            <p className="text-sm text-muted">
              Publishing will make this assignment visible to all enrolled students. They will be able to start
              submitting answers. This action can be reversed by unpublishing (contact support if needed).
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-subtle hover:text-text transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => publishMutation.mutate()}
                disabled={publishMutation.isPending}
                className="flex items-center gap-2 bg-confirmed-green opacity-90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {publishMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  'Yes, Publish'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
