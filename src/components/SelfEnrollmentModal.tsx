import React, { useState } from 'react';
import { callApi } from '../api/client';
import { Dialog } from './ui/Dialog';
import { Button } from './ui/Button';
import { FormField } from './ui/FormField';

interface Props {
  token: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (courseName: string) => void;
}

export const SelfEnrollmentModal: React.FC<Props> = ({
  token,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setIsSubmitting(true);
    setError(null);

    const res = await callApi('POST', '/enroll/self', {
      token,
      body: { code: code.trim() },
    });

    setIsSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else {
      const courseData = res.data as { name?: string } | null;
      onSuccess(courseData?.name || 'Course');
      setCode('');
      onClose();
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="🔑 Self-Enroll with Course Code"
      showCloseButton={true}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="text-xs text-danger-400 bg-danger-500/10 p-2.5 rounded-lg border border-danger-500/20">
            {error}
          </div>
        )}

        <FormField
          label="Passcode / Enrollment Key"
          htmlFor="enrollment-key"
          helpText="Ask your course instructor for the 8-character course passcode."
          required
        >
          <input
            id="enrollment-key"
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. PHYS2026"
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm font-mono text-white tracking-widest focus:outline-none focus:border-brand-500 uppercase"
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-2 border-t border-tone-800">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
          >
            Join Course
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
