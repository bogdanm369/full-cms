import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchArticles, fetchCategories } from '../api';
import type { Article, Category, PagedResponse } from '../types';

export default function ArticlesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState<PagedResponse<Article> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);

  const page = Number(searchParams.get('page') ?? '0');
  const category = searchParams.get('category') ?? '';

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    fetchArticles(page, 10, category || undefined)
      .then(setResult)
      .catch((e) => setError(e.message));
  }, [page, category]);

  function setCategory(slug: string) {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug); else next.delete('category');
    next.delete('page');
    setSearchParams(next);
  }

  function setPage(p: number) {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(p));
    setSearchParams(next);
  }

  return (
    <div>
      <h1>Articles</h1>
      <div className="filters">
        <button className={!category ? 'chip active' : 'chip'} onClick={() => setCategory('')}>
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={category === c.slug ? 'chip active' : 'chip'}
            onClick={() => setCategory(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>
      {error && <p className="error">Could not load articles: {error}</p>}
      <div className="article-list">
        {result?.content.map((a) => (
          <article key={a.id} className="card">
            <h2><Link to={`/articles/${a.slug}`}>{a.title}</Link></h2>
            <p className="meta">
              {a.publishedAt ? new Date(a.publishedAt).toLocaleDateString() : ''}
              {a.category ? ` · ${a.category.name}` : ''}
            </p>
            {a.excerpt && <p>{a.excerpt}</p>}
          </article>
        ))}
        {result && result.content.length === 0 && <p className="muted">No articles found.</p>}
      </div>
      {result && result.totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 0} onClick={() => setPage(page - 1)}>← Prev</button>
          <span>Page {page + 1} of {result.totalPages}</span>
          <button disabled={page >= result.totalPages - 1} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
