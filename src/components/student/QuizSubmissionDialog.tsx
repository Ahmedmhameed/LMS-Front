import { formatNumber } from "../../i18n/format";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3 text-warning-600">
          <ShieldAlert className="w-8 h-8 shrink-0" />
          <span>{t("ui.submitQuizAttempt2")}</span>
        </div>
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("ui.continueQuiz")}
          </Button>
          <Button
            variant="primary"
            onClick={onConfirm}
            isLoading={isSubmitting}
            className="bg-success-600 hover:bg-success-700"
          >
            {t("ui.confirmSubmission")}
          </Button>
        </>
      }
    >
      {unansweredCount > 0 ? (
        <p className="text-sm text-text-muted">
          {t("student.unanswered", { remaining: formatNumber(unansweredCount) })}
        </p>
      ) : (
        <p className="text-sm text-text-muted">
          {t("ui.allQuestionsHaveBeenAnsweredOnceSubmitted")}
        </p>
      )}
    </Dialog>
  );
};
