import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteArticle, listArticles } from '../api';
import type { Article, PagedResponse } from '../types';

export default function ArticlesPage() {
  const [result, setResult] = useState<PagedResponse<Article> | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listArticles(page, 20, search).then(setResult).catch((e) => setError(e.message));
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  async function onDelete(a: Article) {
    if (!window.confirm(`Delete article "${a.title}"?`)) return;
    try {
      await deleteArticle(a.id);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Articles</h1>
        <Link className="btn btn-primary" to="/articles/new">+ New article</Link>
      </div>
      <input
        className="input search"
        placeholder="Search by title…"
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(0); }}
      />
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead>
          <tr><th>Title</th><th>Status</th><th>Category</th><th>Updated</th><th /></tr>
        </thead>
        <tbody>
          {result?.content.map((a) => (
            <tr key={a.id}>
              <td><Link to={`/articles/${a.id}`}>{a.title}</Link><div className="muted small">/{a.slug}</div></td>
              <td><span className={`badge ${a.status === 'PUBLISHED' ? 'badge-green' : 'badge-gray'}`}>{a.status}</span></td>
              <td>{a.category?.name ?? '—'}</td>
              <td>{new Date(a.updatedAt).toLocaleString()}</td>
              <td className="row-actions">
                <Link className="btn btn-small" to={`/articles/${a.id}`}>Edit</Link>
                <button className="btn btn-small btn-danger" onClick={() => onDelete(a)}>Delete</button>
              </td>
            </tr>
          ))}
          {result && result.content.length === 0 && (
            <tr><td colSpan={5} className="muted">No articles found.</td></tr>
          )}
        </tbody>
      </table>
      {result && result.totalPages > 1 && (
        <div className="pagination">
          <button className="btn" disabled={page <= 0} onClick={() => setPage(page - 1)}>← Prev</button>
          <span>Page {page + 1} / {result.totalPages}</span>
          <button className="btn" disabled={page >= result.totalPages - 1} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
