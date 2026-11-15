import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchArticles } from '../api';
import type { Article } from '../types';

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchArticles(0, 5)
      .then((page) => setArticles(page.content))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>Welcome</h1>
        <p className="muted">The latest from our site.</p>
      </section>
      {error && <p className="error">Could not load articles: {error}</p>}
      <div className="article-list">
        {articles.map((a) => (
          <article key={a.id} className="card">
            <h2><Link to={`/articles/${a.slug}`}>{a.title}</Link></h2>
            <p className="meta">
              {a.publishedAt ? new Date(a.publishedAt).toLocaleDateString() : ''}
              {a.category ? ` · ${a.category.name}` : ''}
              {a.authorUsername ? ` · by ${a.authorUsername}` : ''}
            </p>
            {a.excerpt && <p>{a.excerpt}</p>}
            <Link className="read-more" to={`/articles/${a.slug}`}>Read more →</Link>
          </article>
        ))}
        {!error && articles.length === 0 && <p className="muted">No articles yet.</p>}
      </div>
    </div>
  );
}
