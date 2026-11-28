import React, { useState, useEffect } from 'react';
import { callApi } from '../../api/client';

interface AddModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: number;
  token: string | null;
  onSuccess: () => void;
}

export const AddModuleDialog: React.FC<AddModuleDialogProps> = ({
  open,
  onOpenChange,
  courseId,
  token,
  onSuccess,
}) => {
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDesc, setModuleDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setModuleTitle('');
      setModuleDesc('');
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduleTitle.trim()) return;
    setIsSubmitting(true);
    setError(null);

    const res = await callApi('POST', `/courses/${courseId}/modules`, {
      token,
      body: { title: moduleTitle, description: moduleDesc },
    });

    setIsSubmitting(false);
    if (res.error) {
      setError(res.error);
    } else {
      onSuccess();
      onOpenChange(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-module-title"
      className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <form onSubmit={handleCreateModule} className="bg-surface-muted border border-tone-800 p-6 rounded-2xl max-w-md w-full space-y-4 shadow-2xl">
        <h3 id="add-module-title" className="text-lg font-bold text-white">Create Learning Module</h3>
        {error && <div className="text-xs text-danger-400 bg-danger-500/10 p-2 rounded">{error}</div>}
        <div>
          <label htmlFor="module-title" className="text-xs text-text-muted block mb-1">Module Title</label>
          <input
            id="module-title"
            type="text"
            required
            value={moduleTitle}
            onChange={(e) => setModuleTitle(e.target.value)}
            placeholder="e.g. Module 1: Introduction to Web Architecture"
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
          />
        </div>
        <div>
          <label htmlFor="module-desc" className="text-xs text-text-muted block mb-1">Description (Optional)</label>
          <textarea
            id="module-desc"
            value={moduleDesc}
            onChange={(e) => setModuleDesc(e.target.value)}
            placeholder="Brief summary of module objectives and learning outcomes"
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 bg-tone-800 text-text-secondary rounded-lg text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-sm font-medium"
          >
            {isSubmitting ? 'Saving...' : 'Create Module'}
          </button>
        </div>
      </form>
    </div>
  );
};
