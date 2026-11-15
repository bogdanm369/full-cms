import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchPage } from '../api';
import { renderContent } from '../markdown';
import type { CmsPage } from '../types';

export default function StaticPage() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<CmsPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setPage(null);
    setError(null);
    fetchPage(slug)
      .then(setPage)
      .catch(() => setError('Page not found.'));
  }, [slug]);

  if (error) return <p className="error">{error}</p>;
  if (!page) return <p className="muted">Loading…</p>;

  return (
    <article className="article-detail">
      <h1>{page.title}</h1>
      <div className="content" dangerouslySetInnerHTML={{ __html: renderContent(page.content) }} />
    </article>
  );
}
