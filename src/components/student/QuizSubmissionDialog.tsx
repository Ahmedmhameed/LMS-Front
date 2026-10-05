import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';

export interface QuizSubmissionDialogProps {
  isOpen: boolean;
  unansweredCount: number;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const QuizSubmissionDialog: React.FC<QuizSubmissionDialogProps> = ({
  isOpen,
  unansweredCount,
  isSubmitting,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3 text-amber-600">
          <ShieldAlert className="w-8 h-8 shrink-0" />
          <span>Submit Quiz Attempt?</span>
        </div>
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Continue Quiz
          </Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            isLoading={isSubmitting}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            Confirm Submission
          </Button>
        </>
      }
    >
      {unansweredCount > 0 ? (
        <p className="text-sm text-slate-600">
          You still have <span className="font-bold text-amber-600">{unansweredCount} unanswered questions</span>. Are you sure you want to finalize and lock your submission now?
        </p>
      ) : (
        <p className="text-sm text-slate-600">
          All questions have been answered. Once submitted, you cannot modify your answers.
        </p>
      )}
    </Dialog>
  );
};
