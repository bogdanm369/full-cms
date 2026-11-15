import DOMPurify from 'dompurify';

/**
 * Sanitizes CMS-authored HTML (produced by the admin app's rich text editor)
 * before rendering it on the public site.
 */
export function renderContent(html?: string | null): string {
  if (!html) return '';
  return DOMPurify.sanitize(html);
}
