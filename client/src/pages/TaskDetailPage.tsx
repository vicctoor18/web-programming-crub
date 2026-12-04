import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getTask, type Task } from '../api/items';
import { StatusBadge } from '../components/StatusBadge';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTask(id!).then(setTask, (e: Error) => setError(e.message));
  }, [id]);

  if (error)
    return (
      <>
        <p className="error">{error}</p>
        <Link to="/tasks">← Back to tasks</Link>
      </>
    );
  if (!task) return <p>Loading…</p>;

  return (
    <>
      <Link to="/tasks">← Back to tasks</Link>
      <article className="card">
        <h1>{task.title}</h1>
        <p>
          <StatusBadge status={task.status} />
          {task.category && (
            <span className="badge" style={{ background: task.category.color, color: '#fff' }}>
              {task.category.name}
            </span>
          )}
        </p>
        <p className="description">
          {task.description || <em className="muted">No description</em>}
        </p>
        <dl className="meta">
          <dt>Due date</dt>
          <dd>{task.dueDate ? formatDate(task.dueDate) : '—'}</dd>
          <dt>Created</dt>
          <dd>{formatDate(task.createdAt)}</dd>
          <dt>Updated</dt>
          <dd>{formatDate(task.updatedAt)}</dd>
        </dl>
      </article>
    </>
  );
}
