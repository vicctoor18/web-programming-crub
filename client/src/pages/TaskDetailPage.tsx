import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteTask, getTask, type Task } from '../api/items';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getTask(id!).then(setTask, (e: Error) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteTask(id!);
      navigate('/tasks', { replace: true });
    } catch (e) {
      setError((e as Error).message);
      setConfirming(false);
      setDeleting(false);
    }
  }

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
        <div className="actions">
          <Link to={`/tasks/${task.id}/edit`} className="btn">
            Edit
          </Link>
          <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
            Delete
          </button>
        </div>
      </article>
      <ConfirmDialog
        open={confirming}
        title="Delete task?"
        message={`"${task.title}" will be permanently deleted.`}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
