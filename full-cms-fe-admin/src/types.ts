export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export type ArticleStatus = 'DRAFT' | 'PUBLISHED';

export interface Article {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  status: ArticleStatus;
  category?: Category | null;
  tags: string[];
  authorUsername?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
}

export interface ArticleRequest {
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  status: ArticleStatus;
  categoryId?: number | null;
  tags: string[];
}

export interface CmsPage {
  id: number;
  title: string;
  slug: string;
  content?: string | null;
  sortOrder: number;
  published: boolean;
  showInNav: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PageRequest {
  title: string;
  slug: string;
  content?: string | null;
  sortOrder: number;
  published: boolean;
  showInNav: boolean;
}

export interface CategoryRequest {
  name: string;
  slug: string;
  description?: string | null;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface User {
  id: string;
  username: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  enabled: boolean;
  roles?: string[] | null;
}

export interface UserListResponse {
  users: User[];
  total: number;
}

export interface Stats {
  articles: number;
  publishedArticles: number;
  draftArticles: number;
  pages: number;
  categories: number;
}
