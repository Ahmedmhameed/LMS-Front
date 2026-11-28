import React, { useState, useEffect } from 'react';
import { callApi } from '../../api/client';

interface AddResourceDialogProps {
  moduleId: number | null;
  lessonId: number | null;
  onOpenChange: (open: boolean) => void;
  token: string | null;
  onSuccess: () => void;
}

export const AddResourceDialog: React.FC<AddResourceDialogProps> = ({
  moduleId,
  lessonId,
  onOpenChange,
  token,
  onSuccess,
}) => {
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceType, setResourceType] = useState<'file' | 'url' | 'page'>('page');
  const [externalUrl, setExternalUrl] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [fileObj, setFileObj] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOpen = moduleId !== null || lessonId !== null;

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResourceTitle('');
      setResourceType('page');
      setExternalUrl('');
      setContentHtml('');
      setFileObj(null);
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onOpenChange]);

  if (!isOpen) return null;

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceTitle.trim()) return;
    setIsSubmitting(true);
    setError(null);

    let endpoint = `/modules/${moduleId}/resources`;
    if (lessonId) {
      endpoint = `/lessons/${lessonId}/resources`;
    }

    let bodyData: unknown = {
      title: resourceTitle,
      type: resourceType,
      external_url: resourceType === 'url' ? externalUrl : undefined,
      content_html: resourceType === 'page' ? contentHtml : undefined,
    };

    if (resourceType === 'file' && fileObj) {
      const formData = new FormData();
      formData.append('title', resourceTitle);
      formData.append('type', 'file');
      formData.append('file', fileObj);
      bodyData = formData;
    }

    const res = await callApi('POST', endpoint, {
      token,
      body: bodyData,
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
      aria-labelledby="add-resource-title"
      className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <form onSubmit={handleCreateResource} className="bg-surface-muted border border-tone-800 p-6 rounded-2xl max-w-md w-full space-y-4 shadow-2xl">
        <h3 id="add-resource-title" className="text-lg font-bold text-white">Add Attachment Resource</h3>
        {error && <div className="text-xs text-danger-400 bg-danger-500/10 p-2 rounded">{error}</div>}
        <div>
          <label htmlFor="resource-title" className="text-xs text-text-muted block mb-1">Title</label>
          <input
            id="resource-title"
            type="text"
            required
            value={resourceTitle}
            onChange={(e) => setResourceTitle(e.target.value)}
            placeholder="e.g. Lecture Slides PDF"
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
          />
        </div>
        <div>
          <label htmlFor="resource-type" className="text-xs text-text-muted block mb-1">Resource Type</label>
          <select
            id="resource-type"
            value={resourceType}
            onChange={(e) => setResourceType(e.target.value as 'file' | 'url' | 'page')}
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
          >
            <option value="page">Native HTML Page</option>
            <option value="url">External Web Link</option>
            <option value="file">Protected Upload File (PDF/PPT/DOC)</option>
          </select>
        </div>

        {resourceType === 'file' && (
          <div>
            <label htmlFor="upload-file" className="text-xs text-text-muted block mb-1">Upload File (Max 20MB)</label>
            <input
              id="upload-file"
              type="file"
              required
              onChange={(e) => setFileObj(e.target.files?.[0] || null)}
              className="w-full text-xs text-text-muted file:me-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:bg-brand-600/20 file:text-brand-300 hover:file:bg-brand-600/30"
            />
          </div>
        )}

        {resourceType === 'url' && (
          <div>
            <label htmlFor="external-url" className="text-xs text-text-muted block mb-1">External URL</label>
            <input
              id="external-url"
              type="url"
              required
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://example.com/docs"
              className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        )}

        {resourceType === 'page' && (
          <div>
            <label htmlFor="page-content" className="text-xs text-text-muted block mb-1">Page Content</label>
            <textarea
              id="page-content"
              rows={4}
              required
              value={contentHtml}
              onChange={(e) => setContentHtml(e.target.value)}
              placeholder="<p>Supplementary reading content...</p>"
              className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        )}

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
            {isSubmitting ? 'Saving...' : 'Add Resource'}
          </button>
        </div>
      </form>
    </div>
  );
};
