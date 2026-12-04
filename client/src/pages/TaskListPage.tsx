import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  listTasks,
  STATUS_LABELS,
  type Paginated,
  type SortField,
  type Task,
  type TaskStatus,
} from '../api/items';
import { StatusBadge } from '../components/StatusBadge';

const PAGE_SIZE = 10;

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'title:asc', label: 'Title A–Z' },
  { value: 'title:desc', label: 'Title Z–A' },
  { value: 'dueDate:asc', label: 'Due date (soonest)' },
  { value: 'dueDate:desc', label: 'Due date (latest)' },
];

/** Filters, sort and page live in the URL, so they survive reloads and the back button. */
export function TaskListPage() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const search = params.get('search') ?? '';
  const status = (params.get('status') ?? '') as TaskStatus | '';
  const sort = params.get('sort') ?? 'createdAt:desc';
  const [sortBy, order] = sort.split(':') as [SortField, 'asc' | 'desc'];

  const [searchInput, setSearchInput] = useState(search);
  const [result, setResult] = useState<Paginated<Task> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listTasks({
      page,
      pageSize: PAGE_SIZE,
      search: search || undefined,
      status: status || undefined,
      sortBy,
      order,
    }).then(
      (r) => {
        if (cancelled) return;
        setResult(r);
        setError(null);
      },
      (e: Error) => !cancelled && setError(e.message),
    );
    return () => {
      cancelled = true;
    };
  }, [page, search, status, sortBy, order]);

  /** Updates some URL params; any filter change goes back to page 1. */
  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    update({ search: searchInput.trim() });
  }

  return (
    <>
      <div className="page-header">
        <h1>My tasks</h1>
        <Link to="/tasks/new" className="btn">
          + New task
        </Link>
      </div>

      <div className="toolbar">
        <form onSubmit={handleSearch} className="search">
          <input
            type="search"
            placeholder="Search by title…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search by title"
          />
          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>
        <select
          value={status}
          onChange={(e) => update({ status: e.target.value })}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort">
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {!error && !result && <p>Loading…</p>}
      {result && (
        <>
          <ul className="task-list">
            {result.data.map((task) => (
              <li key={task.id} className="card task-row">
                <Link to={`/tasks/${task.id}`} className="task-title">
                  {task.title}
                </Link>
                <StatusBadge status={task.status} />
              </li>
            ))}
          </ul>
          {result.totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={page <= 1}
                onClick={() => update({ page: String(page - 1) })}
              >
                ← Previous
              </button>
              <span>
                Page {result.page} of {result.totalPages} · {result.total} tasks
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={page >= result.totalPages}
                onClick={() => update({ page: String(page + 1) })}
              >
                Next →
              </button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
