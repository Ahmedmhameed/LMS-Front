import React from 'react';

export interface FormFieldProps {
  label?: React.ReactNode;
  error?: string;
  required?: boolean;
  helpText?: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  required,
  helpText,
  htmlFor,
  className = '',
  children,
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-sm font-medium text-text-secondary dark:text-text-secondary"
        >
          {label}
          {required && <span className="text-danger-500 ml-1" aria-hidden="true">*</span>}
        </label>
      )}

      {children}

      {helpText && !error && (
        <p className="text-xs text-text-muted dark:text-text-muted">{helpText}</p>
      )}

      {error && (
        <p className="text-xs font-medium text-danger-600 dark:text-danger-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
