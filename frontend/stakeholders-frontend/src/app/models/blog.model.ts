export interface BlogImage {
  id?: string;
  blogId?: string;
  path: string;
}

export interface Blog {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  images?: BlogImage[];
}