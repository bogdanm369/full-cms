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

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
