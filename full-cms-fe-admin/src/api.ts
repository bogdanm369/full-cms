import { keycloak } from './keycloak';
import type {
  Article, ArticleRequest, Category, CategoryRequest, CmsPage,
  PagedResponse, PageRequest, Stats, User, UserListResponse,
} from './types';

const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8082';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  try {
    await keycloak.updateToken(30);
  } catch {
    keycloak.login();
    throw new Error('Session expired, redirecting to login…');
  }
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${keycloak.token}`,
      ...(options.headers ?? {}),
    },
  });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body?.message) {
        message = typeof body.message === 'string' ? body.message : JSON.stringify(body.message);
      }
    } catch { /* ignore */ }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ---- stats ----
export const getStats = () => request<Stats>('/api/admin/stats');

// ---- articles ----
export const listArticles = (page = 0, size = 20, search = '') => {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (search) params.set('search', search);
  return request<PagedResponse<Article>>(`/api/admin/articles?${params}`);
};
export const getArticle = (id: number) => request<Article>(`/api/admin/articles/${id}`);
export const createArticle = (body: ArticleRequest) =>
  request<Article>('/api/admin/articles', { method: 'POST', body: JSON.stringify(body) });
export const updateArticle = (id: number, body: ArticleRequest) =>
  request<Article>(`/api/admin/articles/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteArticle = (id: number) =>
  request<void>(`/api/admin/articles/${id}`, { method: 'DELETE' });

// ---- pages ----
export const listPages = () => request<CmsPage[]>('/api/admin/pages');
export const getPage = (id: number) => request<CmsPage>(`/api/admin/pages/${id}`);
export const createPage = (body: PageRequest) =>
  request<CmsPage>('/api/admin/pages', { method: 'POST', body: JSON.stringify(body) });
export const updatePage = (id: number, body: PageRequest) =>
  request<CmsPage>(`/api/admin/pages/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deletePage = (id: number) =>
  request<void>(`/api/admin/pages/${id}`, { method: 'DELETE' });

// ---- categories ----
export const listCategories = () => request<Category[]>('/api/admin/categories');
export const createCategory = (body: CategoryRequest) =>
  request<Category>('/api/admin/categories', { method: 'POST', body: JSON.stringify(body) });
export const updateCategory = (id: number, body: CategoryRequest) =>
  request<Category>(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteCategory = (id: number) =>
  request<void>(`/api/admin/categories/${id}`, { method: 'DELETE' });

// ---- users (ADMIN only) ----
export const listUsers = (search = '') => {
  const params = new URLSearchParams({ first: '0', max: '100' });
  if (search) params.set('search', search);
  return request<UserListResponse>(`/api/admin/users?${params}`);
};
export const getUser = (id: string) => request<User>(`/api/admin/users/${id}`);
export const createUser = (body: {
  username: string; email?: string; firstName?: string; lastName?: string;
  password: string; enabled: boolean; roles: string[];
}) => request<User>('/api/admin/users', { method: 'POST', body: JSON.stringify(body) });
export const updateUser = (id: string, body: {
  email?: string; firstName?: string; lastName?: string; enabled: boolean; roles: string[];
}) => request<User>(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const resetUserPassword = (id: string, password: string, temporary: boolean) =>
  request<void>(`/api/admin/users/${id}/password`, {
    method: 'PUT',
    body: JSON.stringify({ password, temporary }),
  });
export const deleteUser = (id: string) =>
  request<void>(`/api/admin/users/${id}`, { method: 'DELETE' });
