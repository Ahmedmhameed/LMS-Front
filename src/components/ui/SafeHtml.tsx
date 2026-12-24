import React, { useMemo } from 'react';
import DOMPurify from 'dompurify';

interface SafeHtmlProps extends React.HTMLAttributes<HTMLDivElement> {
  html: string;
}

export const SafeHtml: React.FC<SafeHtmlProps> = ({ html, ...props }) => {
  const sanitizedHtml = useMemo(() => {
    if (!html) return '';
    
    return DOMPurify.sanitize(html, {
      FORBID_TAGS: ['iframe'],
      ADD_ATTR: ['target', 'rel'],
    });
  }, [html]);

  return (
    <div
      {...props}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
};
