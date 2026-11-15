import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createArticle, getArticle, listCategories, updateArticle } from '../api';
import RichTextEditor from '../components/RichTextEditor';
import type { ArticleRequest, ArticleStatus, Category } from '../types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function ArticleEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id;
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<ArticleStatus>('DRAFT');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!id) return;
    getArticle(Number(id))
      .then((a) => {
        setTitle(a.title);
        setSlug(a.slug);
        setSlugTouched(true);
        setExcerpt(a.excerpt ?? '');
        setContent(a.content ?? '');
        setStatus(a.status);
        setCategoryId(a.category?.id ?? '');
        setTags(a.tags.join(', '));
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
    const body: ArticleRequest = {
      title,
      slug,
      excerpt: excerpt || null,
      content: content || null,
      status,
      categoryId: categoryId === '' ? null : categoryId,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    };
    try {
      if (isNew) await createArticle(body);
      else await updateArticle(Number(id), body);
      navigate('/articles');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1>{isNew ? 'New article' : 'Edit article'}</h1>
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
            Status
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as ArticleStatus)}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </label>
          <label>
            Category
            <select
              className="input"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value === '' ? '' : Number(e.target.value))}
            >
              <option value="">— none —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <label>
          Tags <span className="muted small">(comma-separated)</span>
          <input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="news, release" />
        </label>
        <label>
          Excerpt
          <textarea className="input" rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
        </label>
        <div className="field">
          <span className="field-label">Content</span>
          <RichTextEditor value={content} onChange={setContent} />
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button className="btn" type="button" onClick={() => navigate('/articles')}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
