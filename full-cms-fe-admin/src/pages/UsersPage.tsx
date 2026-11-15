import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteUser, listUsers } from '../api';
import { username } from '../keycloak';
import type { User } from '../types';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listUsers(search)
      .then((r) => { setUsers(r.users); setTotal(r.total); })
      .catch((e) => setError(e.message));
  }, [search]);

  useEffect(() => { load(); }, [load]);

  async function onDelete(u: User) {
    if (u.username === username()) {
      window.alert('You cannot delete your own account.');
      return;
    }
    if (!window.confirm(`Delete user "${u.username}"? This cannot be undone.`)) return;
    try {
      await deleteUser(u.id);
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Users <span className="muted small">({total} total)</span></h1>
        <Link className="btn btn-primary" to="/users/new">+ New user</Link>
      </div>
      <input
        className="input search"
        placeholder="Search users…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead>
          <tr><th>Username</th><th>Name</th><th>Email</th><th>Enabled</th><th /></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td><Link to={`/users/${u.id}`}>{u.username}</Link></td>
              <td>{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</td>
              <td>{u.email || '—'}</td>
              <td><span className={`badge ${u.enabled ? 'badge-green' : 'badge-gray'}`}>{u.enabled ? 'Yes' : 'No'}</span></td>
              <td className="row-actions">
                <Link className="btn btn-small" to={`/users/${u.id}`}>Edit</Link>
                <button className="btn btn-small btn-danger" onClick={() => onDelete(u)}>Delete</button>
              </td>
            </tr>
          ))}
          {users.length === 0 && <tr><td colSpan={5} className="muted">No users found.</td></tr>}
        </tbody>
      </table>
      <p className="muted small">
        Service accounts (e.g. <code>service-account-full-cms-be</code>) are technical users — leave them alone.
      </p>
    </div>
  );
}
