import { NavLink, Outlet } from 'react-router-dom';
import { isAdmin, keycloak, username } from '../keycloak';

export default function Layout() {
  return (
    <div className="admin">
      <aside className="sidebar">
        <div className="sidebar-brand">Full CMS<br /><span>Admin</span></div>
        <nav className="sidebar-nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/articles">Articles</NavLink>
          <NavLink to="/pages">Pages</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          {isAdmin() && <NavLink to="/users">Users</NavLink>}
        </nav>
        <div className="sidebar-footer">
          <div className="whoami">
            {username()}
            <span className="role-badge">{isAdmin() ? 'ADMIN' : 'EDITOR'}</span>
          </div>
          <button className="btn btn-ghost" onClick={() => keycloak.logout()}>Sign out</button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
