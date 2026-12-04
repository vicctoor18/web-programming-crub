import { apiFetch } from './client';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  categoryId: string | null;
  category: { id: string; name: string; color: string } | null;
};

export type TaskInput = {
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
};

export type SortField = 'createdAt' | 'updatedAt' | 'title' | 'dueDate' | 'status';

export type ListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: TaskStatus;
  sortBy?: SortField;
  order?: 'asc' | 'desc';
};

export type Paginated<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export function listTasks(params: ListParams): Promise<Paginated<Task>> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, String(value));
  }
  return apiFetch(`/api/items?${query}`);
}

export const getTask = (id: string) => apiFetch<Task>(`/api/items/${id}`);

export const createTask = (input: TaskInput) =>
  apiFetch<Task>('/api/items', { method: 'POST', body: JSON.stringify(input) });

export const updateTask = (id: string, input: TaskInput) =>
  apiFetch<Task>(`/api/items/${id}`, { method: 'PUT', body: JSON.stringify(input) });

export const deleteTask = (id: string) => apiFetch<void>(`/api/items/${id}`, { method: 'DELETE' });
