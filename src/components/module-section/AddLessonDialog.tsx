import React, { useState, useEffect } from 'react';
import { callApi } from '../../api/client';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';

interface AddLessonDialogProps {
  moduleId: number | null;
  onOpenChange: (open: boolean) => void;
  token: string | null;
  onSuccess: () => void;
}

export const AddLessonDialog: React.FC<AddLessonDialogProps> = ({
  moduleId,
  onOpenChange,
  token,
  onSuccess,
}) => {
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDesc, setLessonDesc] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonType, setLessonType] = useState<'text' | 'video' | 'audio' | 'document' | 'link' | 'embed' | 'mixed'>('text');
  const [videoUrl, setVideoUrl] = useState('');
  const [embedCode, setEmbedCode] = useState('');
  const [durationMins, setDurationMins] = useState<number | ''>('');
  const [lessonStatus, setLessonStatus] = useState<'draft' | 'published'>('published');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (moduleId !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLessonTitle('');
      setLessonDesc('');
      setLessonContent('');
      setLessonType('text');
      setVideoUrl('');
      setEmbedCode('');
      setDurationMins('');
      setLessonStatus('published');
      setError(null);
    }
  }, [moduleId]);

  if (moduleId === null) return null;

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim()) return;
    setIsSubmitting(true);
    setError(null);

    const res = await callApi('POST', `/modules/${moduleId}/lessons`, {
      token,
      body: {
        title: lessonTitle,
        description: lessonDesc || undefined,
        content: lessonContent || undefined,
        type: lessonType,
        video_url: videoUrl || undefined,
        embed_code: embedCode || undefined,
        estimated_duration_minutes: durationMins !== '' ? Number(durationMins) : undefined,
        status: lessonStatus,
      },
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
    <Dialog
      isOpen={moduleId !== null}
      onClose={() => onOpenChange(false)}
      title="Create Rich Media Lesson"
      showCloseButton={false}
    >
      <form onSubmit={handleCreateLesson} className="space-y-4 max-h-[75vh] overflow-y-auto">
        {error && <div className="text-xs text-danger-400 bg-danger-500/10 p-2 rounded">{error}</div>}

        <FormField label="Lesson Title" htmlFor="lesson-title" required>
          <input
            id="lesson-title"
            type="text"
            required
            value={lessonTitle}
            onChange={(e) => setLessonTitle(e.target.value)}
            placeholder="e.g. Lesson 1.1: HTTP Protocol Fundamentals"
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Lesson Type" htmlFor="lesson-type">
            <select
              id="lesson-type"
              value={lessonType}
              onChange={(e) => setLessonType(e.target.value as 'text' | 'video' | 'audio' | 'document' | 'link' | 'embed' | 'mixed')}
              className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            >
              <option value="text">Rich Text / Article</option>
              <option value="video">Video Lecture</option>
              <option value="audio">Audio Podcast / Recording</option>
              <option value="document">Document / PDF</option>
              <option value="link">External Web Resource</option>
              <option value="embed">Embedded Widget / Slides</option>
              <option value="mixed">Mixed Content</option>
            </select>
          </FormField>

          <FormField label="Est. Duration (Minutes)" htmlFor="duration-mins">
            <input
              id="duration-mins"
              type="number"
              min={1}
              value={durationMins}
              onChange={(e) => setDurationMins(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="e.g. 15"
              className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </FormField>
        </div>

        {(lessonType === 'video' || lessonType === 'audio') && (
          <FormField label="Video / Audio Stream URL" htmlFor="video-url">
            <input
              id="video-url"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://example.com/audio.mp3"
              className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </FormField>
        )}

        {lessonType === 'embed' && (
          <FormField label="Embed Code (iFrame / Widget)" htmlFor="embed-code">
            <textarea
              id="embed-code"
              rows={3}
              value={embedCode}
              onChange={(e) => setEmbedCode(e.target.value)}
              placeholder='<iframe src="https://player.vimeo.com/video/..." width="640" height="360"></iframe>'
              className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </FormField>
        )}

        <FormField label="Rich Text Content (Sanitized HTML supported)" htmlFor="lesson-content">
          <textarea
            id="lesson-content"
            rows={5}
            value={lessonContent}
            onChange={(e) => setLessonContent(e.target.value)}
            placeholder="<p>Detailed educational content and notes...</p>"
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
          />
        </FormField>

        <FormField label="Publication Status" htmlFor="lesson-status">
          <select
            id="lesson-status"
            value={lessonStatus}
            onChange={(e) => setLessonStatus(e.target.value as 'draft' | 'published')}
            className="w-full bg-surface-muted border border-tone-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
          >
            <option value="published">Published (Visible to Enrolled Students)</option>
            <option value="draft">Draft (Hidden from Students)</option>
          </select>
        </FormField>

        <div className="flex justify-end gap-2 pt-2 border-t border-tone-800">
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
          >
            Save Lesson
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
