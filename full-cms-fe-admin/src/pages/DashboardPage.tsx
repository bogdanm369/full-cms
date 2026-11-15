import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../api';
import type { Stats } from '../types';

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStats().then(setStats).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h1>Dashboard</h1>
      {error && <p className="error">{error}</p>}
      {stats && (
        <div className="stat-grid">
          <Link to="/articles" className="stat-card">
            <div className="stat-value">{stats.articles}</div>
            <div className="stat-label">Articles</div>
            <div className="stat-sub">{stats.publishedArticles} published · {stats.draftArticles} drafts</div>
          </Link>
          <Link to="/pages" className="stat-card">
            <div className="stat-value">{stats.pages}</div>
            <div className="stat-label">Pages</div>
          </Link>
          <Link to="/categories" className="stat-card">
            <div className="stat-value">{stats.categories}</div>
            <div className="stat-label">Categories</div>
          </Link>
        </div>
      )}
      <div className="quick-actions">
        <Link className="btn btn-primary" to="/articles/new">+ New article</Link>
        <Link className="btn" to="/pages/new">+ New page</Link>
      </div>
    </div>
  );
}
