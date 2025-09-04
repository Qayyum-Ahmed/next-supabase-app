export interface User {
  id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  created_at?: string;
}

export interface Post {
  id: string;
  title: string;
  body: string;
  excerpt?: string;
  author_id: string;
  author_name?: string;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePostInput {
  title: string;
  body: string;
  author_id: string;
  author_name: string;
  excerpt?: string;
}

export interface PostsResponse {
  posts: Post[];
  totalCount: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface AuthUser {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}