export interface CommentDto {
  id: string;
  taskId: string;
  body: string;
  author: UserRef;
  createdAt: string;
  updatedAt: string;
}

export interface UserRef {
  id: string;
  fullName: string;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
