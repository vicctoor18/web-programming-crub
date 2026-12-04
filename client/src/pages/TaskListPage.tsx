import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listTasks, type Paginated, type Task } from '../api/items';
import { StatusBadge } from '../components/StatusBadge';

export function TaskListPage() {
  const [result, setResult] = useState<Paginated<Task> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listTasks({}).then(setResult, (e: Error) => setError(e.message));
  }, []);

  return (
    <>
      <h1>My tasks</h1>
      {error && <p className="error">{error}</p>}
      {!error && !result && <p>Loading…</p>}
      {result && (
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
      )}
    </>
  );
}
