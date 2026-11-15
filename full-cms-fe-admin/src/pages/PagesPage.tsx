import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePage, listPages } from '../api';
import type { CmsPage } from '../types';

export default function PagesPage() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listPages().then(setPages).catch((e) => setError(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function onDelete(p: CmsPage) {
    if (!window.confirm(`Delete page "${p.title}"?`)) return;
    try {
      await deletePage(p.id);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Pages</h1>
        <Link className="btn btn-primary" to="/pages/new">+ New page</Link>
      </div>
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead>
          <tr><th>Title</th><th>Order</th><th>Published</th><th>In nav</th><th /></tr>
        </thead>
        <tbody>
          {pages.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/pages/${p.id}`}>{p.title}</Link><div className="muted small">/p/{p.slug}</div></td>
              <td>{p.sortOrder}</td>
              <td><span className={`badge ${p.published ? 'badge-green' : 'badge-gray'}`}>{p.published ? 'Yes' : 'No'}</span></td>
              <td>{p.showInNav ? 'Yes' : 'No'}</td>
              <td className="row-actions">
                <Link className="btn btn-small" to={`/pages/${p.id}`}>Edit</Link>
                <button className="btn btn-small btn-danger" onClick={() => onDelete(p)}>Delete</button>
              </td>
            </tr>
          ))}
          {pages.length === 0 && <tr><td colSpan={5} className="muted">No pages yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
