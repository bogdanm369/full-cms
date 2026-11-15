import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchArticle } from '../api';
import { renderContent } from '../markdown';
import type { Article } from '../types';

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setArticle(null);
    setError(null);
    fetchArticle(slug)
      .then(setArticle)
      .catch(() => setError('Article not found.'));
  }, [slug]);

  if (error) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link to="/articles">← Back to articles</Link>
      </div>
    );
  }
  if (!article) return <p className="muted">Loading…</p>;

  return (
    <article className="article-detail">
      <h1>{article.title}</h1>
      <p className="meta">
        {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : ''}
        {article.category ? ` · ${article.category.name}` : ''}
        {article.authorUsername ? ` · by ${article.authorUsername}` : ''}
      </p>
      {article.tags.length > 0 && (
        <p className="tags">{article.tags.map((t) => <span key={t} className="tag">#{t}</span>)}</p>
      )}
      <div className="content" dangerouslySetInnerHTML={{ __html: renderContent(article.content) }} />
      <p><Link to="/articles">← Back to articles</Link></p>
    </article>
  );
}
