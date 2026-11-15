import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPage, getPage, updatePage } from '../api';
import RichTextEditor from '../components/RichTextEditor';
import type { PageRequest } from '../types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function PageEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [content, setContent] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [published, setPublished] = useState(false);
  const [showInNav, setShowInNav] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getPage(Number(id))
      .then((p) => {
        setTitle(p.title);
        setSlug(p.slug);
        setSlugTouched(true);
        setContent(p.content ?? '');
        setSortOrder(p.sortOrder);
        setPublished(p.published);
        setShowInNav(p.showInNav);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  function onTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const body: PageRequest = {
      title,
      slug,
      content: content || null,
      sortOrder,
      published,
      showInNav,
    };
    try {
      if (isNew) await createPage(body);
      else await updatePage(Number(id), body);
      navigate('/pages');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1>{isNew ? 'New page' : 'Edit page'}</h1>
      {error && <p className="error">{error}</p>}
      <form className="form" onSubmit={onSubmit}>
        <label>
          Title
          <input className="input" value={title} onChange={(e) => onTitleChange(e.target.value)} required />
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
        <div className="form-row">
          <label>
            Nav order
            <input
              className="input"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            Published
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={showInNav} onChange={(e) => setShowInNav(e.target.checked)} />
            Show in navigation
          </label>
        </div>
        <div className="field">
          <span className="field-label">Content</span>
          <RichTextEditor value={content} onChange={setContent} />
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button className="btn" type="button" onClick={() => navigate('/pages')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
