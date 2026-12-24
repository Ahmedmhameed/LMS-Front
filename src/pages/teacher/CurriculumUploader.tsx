import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { courseTopicsKey } from '../../api/queryKeys';
import { BookOpen, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';

interface CurriculumUploaderProps {
  topicId: number;
  courseId: number;
  onUploaded?: () => void;
}

export function CurriculumUploader({ topicId, courseId, onUploaded }: CurriculumUploaderProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('No file selected');
      const formData = new FormData();
      formData.append('curriculum_file', file);
      return callApi('POST', `/topics/${topicId}/curriculum`, {
        token,
        body: formData,
      });
    },
    onSuccess: () => {
      setFile(null);
      setError('');
      setUploading(false);
      queryClient.invalidateQueries({ queryKey: courseTopicsKey(courseId) });
      onUploaded?.();
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setError('');
    try {
      await uploadMutation.mutateAsync();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("ui.uploadFailed"));
      setUploading(false);
    }
  };

  const isPdf = file?.type === 'application/pdf' || file?.name.endsWith('.pdf');

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.curriculumFile")}</label>
        <input
          type="file"
          accept=".pdf,.docx,.doc,.txt"
          onChange={e => setFile(e.target.files?.[0] || null)}
          className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-xs text-text focus:outline-none focus:border-primary transition-colors file:me-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-mono file:bg-primary file:text-primary-dark hover:file:bg-primary-light"
        />
        {file && (
          <p className="text-xs font-mono text-accent-teal mt-1.5">
            {t("ui.selected") + " "}{file.name} ({(file.size / 1024).toFixed(1)} {t("ui.kb")}
          </p>
        )}
        {isPdf && (
          <div className="mt-3 flex items-start gap-2 bg-warning-500/10 border border-warning-500/20 text-warning-300 px-3.5 py-2.5 rounded-md text-xs font-mono">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {t("ui.pdfExtractionIsCurrentlyMockedServerSide")}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-danger-500/10 border border-danger-500/20 text-danger-400 px-3.5 py-2.5 rounded-md text-xs font-mono">
          {error}
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="sm"
        disabled={!file || uploading}
      >
        {uploading ? (
          <>
            <Loader2 className="w-4 h-4 me-1.5 animate-spin" />
            {t("ui.uploading")}
          </>
        ) : (
          <>
            <BookOpen className="w-4 h-4 me-1.5 inline-block" />
            {t("ui.uploadCurriculum")}
          </>
        )}
      </Button>
    </form>
  );
}

