import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createUser, getUser, resetUserPassword, updateUser } from '../api';

const ALL_ROLES = ['ADMIN', 'EDITOR'];

export default function UserEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();

  const [usernameValue, setUsernameValue] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [roles, setRoles] = useState<string[]>(['EDITOR']);
  const [password, setPassword] = useState('');
  const [temporary, setTemporary] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getUser(id)
      .then((u) => {
        setUsernameValue(u.username);
        setEmail(u.email ?? '');
        setFirstName(u.firstName ?? '');
        setLastName(u.lastName ?? '');
        setEnabled(u.enabled);
        setRoles(u.roles ?? []);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  function toggleRole(role: string) {
    setRoles((prev) => prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (isNew) {
        await createUser({
          username: usernameValue,
          email: email || undefined,
          firstName: firstName || undefined,
          lastName: lastName || undefined,
          password,
          enabled,
          roles,
        });
      } else {
        await updateUser(id!, {
          email: email || undefined,
          firstName: firstName || undefined,
          lastName: lastName || undefined,
          enabled,
          roles,
        });
      }
      navigate('/users');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function onResetPassword() {
    if (!password) {
      setError('Enter a new password first.');
      return;
    }
    setError(null);
    try {
      await resetUserPassword(id!, password, temporary);
      setPassword('');
      setNotice('Password updated.');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <h1>{isNew ? 'New user' : `Edit user: ${usernameValue}`}</h1>
      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}
      <form className="form" onSubmit={onSubmit}>
        {isNew && (
          <label>
            Username
            <input className="input" value={usernameValue} onChange={(e) => setUsernameValue(e.target.value)} required />
          </label>
        )}
        <div className="form-row">
          <label>
            First name
            <input className="input" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </label>
          <label>
            Last name
            <input className="input" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </label>
        </div>
        <label>
          Email
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Account enabled
        </label>
        <fieldset className="roles">
          <legend>Roles</legend>
          {ALL_ROLES.map((role) => (
            <label key={role} className="checkbox">
              <input type="checkbox" checked={roles.includes(role)} onChange={() => toggleRole(role)} />
              {role}
            </label>
          ))}
        </fieldset>
        {isNew && (
          <label>
            Initial password
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        )}
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button className="btn" type="button" onClick={() => navigate('/users')}>Cancel</button>
        </div>
      </form>

      {!isNew && (
        <div className="card password-card">
          <h3>Reset password</h3>
          <div className="form-row">
            <label>
              New password
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="checkbox">
              <input type="checkbox" checked={temporary} onChange={(e) => setTemporary(e.target.checked)} />
              Must change at next login
            </label>
          </div>
          <button className="btn" type="button" onClick={onResetPassword}>Set password</button>
        </div>
      )}
    </div>
  );
}
