import { useTranslation } from "react-i18next";
import React, { useRef } from 'react';
import { Upload, X, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface AssignmentFileUploaderProps {
  files: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
  maxSizeMb?: number;
  allowedTypes?: string[];
}

export const AssignmentFileUploader: React.FC<AssignmentFileUploaderProps> = ({
  files,
  onChange,
  maxFiles = 5,
  maxSizeMb = 20,
  allowedTypes = [],
}) => {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileAdd = (incoming: FileList | null) => {
    if (!incoming) return;
    const added: File[] = [];

    for (let i = 0; i < incoming.length; i++) {
      const f = incoming.item(i);
      if (!f) continue;

      if (files.length + added.length >= maxFiles) {
        toast.error(`Maximum allowed files limit of ${maxFiles} reached.`);
        break;
      }

      if (f.size > maxSizeMb * 1024 * 1024) {
        toast.error(`File "${f.name}" exceeds the maximum allowed size of ${maxSizeMb}MB.`);
        continue;
      }

      if (allowedTypes.length > 0) {
        const mime = f.type;
        const ext = `.${f.name.split('.').pop()?.toLowerCase()}`;
        const isAllowed = allowedTypes.includes(mime) || allowedTypes.includes(ext);
        if (!isAllowed) {
          toast.error(`File type for "${f.name}" is not in the allowed list.`);
          continue;
        }
      }

      added.push(f);
    }

    onChange([...files, ...added]);
  };

  const handleRemove = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-border-strong hover:border-brand-500 rounded-xl p-6 text-center cursor-pointer transition bg-surface-muted/50 dark:bg-surface-muted/50"
      >
        <Upload className="w-8 h-8 text-action-link dark:text-action-link mx-auto mb-2" />
        <p className="text-sm font-semibold text-text">
          {t("learningContent.filePicker")}
        </p>
        <p className="text-xs text-muted mt-1">
          {t("learningContent.fileLimits", { files: maxFiles, size: maxSizeMb })}
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={e => handleFileAdd(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center p-3 bg-surface rounded-lg border border-border text-xs shadow-sm"
            >
              <div className="flex items-center gap-2 truncate">
                <FileText className="w-4 h-4 text-action-link shrink-0" />
                <span className="font-semibold text-text truncate">{file.name}</span>
                <span className="text-text-muted text-[10px]">
                  ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 text-text-muted hover:text-danger-600 rounded transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
