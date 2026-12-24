import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { BulkEnrollmentReport } from '../types';
import { UserCheck, Upload, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog } from './ui/Dialog';
import { Button } from './ui/Button';
import { FormField } from './ui/FormField';

interface BulkEnrollmentModalProps {
  courseId: number;
  courseName?: string;
  onClose: () => void;
  onEnrolled?: () => void;
  onSuccess?: () => void;
}

export const BulkEnrollmentModal: React.FC<BulkEnrollmentModalProps> = ({
  courseId,
  courseName = 'Course',
  onClose,
  onEnrolled,
  onSuccess,
}) => {
  const { token } = useAuth();
  const [csvContent, setCsvContent] = useState('');
  const [report, setReport] = useState<BulkEnrollmentReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handlePreview = async () => {
    if (!token || !csvContent.trim()) return;

    setLoading(true);
    const res = await callApi('POST', `/courses/${courseId}/enrollments/import/preview`, {
      token,
      body: { csv_content: csvContent },
    });

    if (res.error) {
      toast.error(res.error);
    } else if (res.data) {
      setReport(res.data as BulkEnrollmentReport);
    }
    setLoading(false);
  };

  const handleConfirm = async () => {
    if (!token || !report || !report.rows) return;

    const validRows = report.rows.filter(r => r.status !== 'invalid_email');
    if (validRows.length === 0) {
      toast.warning('No valid student rows to process.');
      return;
    }

    setSubmitting(true);
    const res = await callApi('POST', `/courses/${courseId}/enrollments/import`, {
      token,
      body: { rows: validRows },
    });

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(res.message || 'Bulk enrollment completed.');
      onEnrolled?.();
      onSuccess?.();
      onClose();
    }
    setSubmitting(false);
  };

  return (
    <Dialog
      isOpen={true}
      onClose={onClose}
      maxWidth="xl"
      title={
        <div className="flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-action-link" />
          <span>Bulk CSV Enrollment ({courseName})</span>
        </div>
      }
    >
      <div className="space-y-4 max-h-[75vh] overflow-y-auto">
        {!report ? (
          <div className="space-y-4">
            <FormField label="Paste Student CSV Data (Format: email,name)">
              <textarea
                rows={8}
                value={csvContent}
                onChange={e => setCsvContent(e.target.value)}
                placeholder={"email,name\nalice@example.com,Alice Smith\nbob@example.com,Bob Jones"}
                className="w-full p-3 border border-border-strong rounded-xl text-xs font-mono bg-surface-elevated text-text"
              />
            </FormField>

            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={handlePreview}
                disabled={!csvContent.trim()}
                isLoading={loading}
                className="text-xs"
              >
                <Upload className="w-3.5 h-3.5" /> Parse & Preview CSV
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-surface-active rounded-xl">
                <span className="text-xs text-text-muted block font-semibold">Total Rows</span>
                <span className="text-lg font-bold text-text">{report.total_rows}</span>
              </div>
              <div className="p-3 bg-success-50 dark:bg-success-950/40 rounded-xl border border-success-200">
                <span className="text-xs text-success-800 dark:text-success-300 block font-semibold">Ready to Enroll</span>
                <span className="text-lg font-bold text-success-700 dark:text-success-400">{report.ready_to_enroll}</span>
              </div>
              <div className="p-3 bg-warning-50 dark:bg-warning-950/40 rounded-xl border border-warning-200">
                <span className="text-xs text-warning-800 dark:text-warning-300 block font-semibold">Already Enrolled</span>
                <span className="text-lg font-bold text-warning-700 dark:text-warning-400">{report.already_enrolled}</span>
              </div>
            </div>

            <div className="space-y-2">
              {report.rows?.map(r => (
                <div key={r.row} className="p-3 rounded-lg border border-tone-200 text-xs flex justify-between items-center">
                  <div>
                    <span className="font-bold text-text">{r.email}</span>
                    <span className="text-text-muted ms-2">({r.name})</span>
                  </div>

                  {r.status === 'ready_to_enroll' || r.status === 'will_create_user' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-success-600 font-bold">
                      <CheckCircle2 className="w-3 h-3" /> Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] text-warning-600 font-bold">
                      <AlertTriangle className="w-3 h-3" /> {r.status}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-3 border-t border-border-subtle">
              <Button
                variant="outline"
                onClick={() => setReport(null)}
                className="text-xs"
              >
                ← Edit Source
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                disabled={report.ready_to_enroll === 0}
                isLoading={submitting}
                className="text-xs"
              >
                Confirm Bulk Enrollment ({report.ready_to_enroll} Students)
              </Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
