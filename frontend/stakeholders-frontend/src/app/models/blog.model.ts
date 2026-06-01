export interface BlogImage {
  id?: string;
  blogId?: string;
  path: string;
}

export interface Blog {
  id: string;
  title: string;
  description: string;
  authorId?: string;
  createdAt: string;
  images?: BlogImage[];

  likesCount?: number;
  isLiked?: boolean;
}

export interface ToggleBlogLikeResponse {
  blogId: string;
  userId: string;
  isLiked: boolean;
  likesCount: number;
}