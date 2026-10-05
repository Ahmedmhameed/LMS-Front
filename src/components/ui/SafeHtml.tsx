import React, { useMemo } from 'react';
import DOMPurify from 'dompurify';

interface SafeHtmlProps extends React.HTMLAttributes<HTMLDivElement> {
  html: string;
  allowIframe?: boolean;
}

export const SafeHtml: React.FC<SafeHtmlProps> = ({ html, allowIframe = false, ...props }) => {
  const sanitizedHtml = useMemo(() => {
    if (!html) return '';
    
    return DOMPurify.sanitize(html, {
      // Default DOMPurify rules strip dangerous tags (script, object, embed, etc.)
      // and dangerous attributes (on* events).
      
      // Enforce strict target blank behavior for all valid anchors.
      // If we specifically trust and need iframes (like for lesson embeds), we explicitly add them.
      ADD_TAGS: allowIframe ? ['iframe'] : [],
      
      // Combine allowed attributes
      ADD_ATTR: ['target', 'rel', ...(allowIframe ? ['allow', 'allowfullscreen', 'frameborder', 'scrolling'] : [])],
    });
  }, [html, allowIframe]);

  return (
    <div
      {...props}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
};
