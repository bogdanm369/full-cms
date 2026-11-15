import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { fetchPages } from '../api';
import type { CmsPage } from '../types';

export default function Layout() {
  const [pages, setPages] = useState<CmsPage[]>([]);

  useEffect(() => {
    fetchPages()
      .then((all) => setPages(all.filter((p) => p.showInNav)))
      .catch(() => setPages([]));
  }, []);

  return (
    <div className="site">
      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/" className="brand">Full CMS</NavLink>
          <nav className="nav">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/articles">Articles</NavLink>
            {pages.map((p) => (
              <NavLink key={p.id} to={`/p/${p.slug}`}>{p.title}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="container main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">Powered by Full CMS</div>
      </footer>
    </div>
  );
}
