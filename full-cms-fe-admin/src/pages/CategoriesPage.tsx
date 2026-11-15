import { FormEvent, useCallback, useEffect, useState } from 'react';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../api';
import type { Category, CategoryRequest } from '../types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    listCategories().then(setCategories).catch((e) => setError(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);

  function startEdit(c: Category) {
    setEditing(c);
    setName(c.name);
    setSlug(c.slug);
    setSlugTouched(true);
    setDescription(c.description ?? '');
  }

  function resetForm() {
    setEditing(null);
    setName('');
    setSlug('');
    setSlugTouched(false);
    setDescription('');
  }

  function onNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const body: CategoryRequest = { name, slug, description: description || null };
    try {
      if (editing) await updateCategory(editing.id, body);
      else await createCategory(body);
      resetForm();
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function onDelete(c: Category) {
    if (!window.confirm(`Delete category "${c.name}"? Articles in it keep existing without a category only if no DB constraint blocks it.`)) return;
    try {
      await deleteCategory(c.id);
      if (editing?.id === c.id) resetForm();
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <h1>Categories</h1>
      {error && <p className="error">{error}</p>}
      <div className="two-col">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Slug</th><th /></tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td className="muted">/{c.slug}</td>
                <td className="row-actions">
                  <button className="btn btn-small" onClick={() => startEdit(c)}>Edit</button>
                  <button className="btn btn-small btn-danger" onClick={() => onDelete(c)}>Delete</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && <tr><td colSpan={3} className="muted">No categories yet.</td></tr>}
          </tbody>
        </table>
        <form className="form card" onSubmit={onSubmit}>
          <h3>{editing ? `Edit "${editing.name}"` : 'New category'}</h3>
          <label>
            Name
            <input className="input" value={name} onChange={(e) => onNameChange(e.target.value)} required />
          </label>
          <label>
            Slug
            <input
              className="input"
              value={slug}
              onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              title="lowercase letters, digits and dashes"
              required
            />
          </label>
          <label>
            Description
            <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">{editing ? 'Update' : 'Create'}</button>
            {editing && <button className="btn" type="button" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
