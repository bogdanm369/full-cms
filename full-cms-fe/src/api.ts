import type { Article, Category, CmsPage, PagedResponse } from './types';

const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8082';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function fetchArticles(page = 0, size = 10, category?: string) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (category) params.set('category', category);
  return get<PagedResponse<Article>>(`/api/public/articles?${params}`);
}

export function fetchArticle(slug: string) {
  return get<Article>(`/api/public/articles/${encodeURIComponent(slug)}`);
}

export function fetchPages() {
  return get<CmsPage[]>('/api/public/pages');
}

export function fetchPage(slug: string) {
  return get<CmsPage>(`/api/public/pages/${encodeURIComponent(slug)}`);
}

export function fetchCategories() {
  return get<Category[]>('/api/public/categories');
}
