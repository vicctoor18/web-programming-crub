import { useEffect, useState } from 'react';
import { apiFetch } from './api/client';

type Health = { status: string; database: string };

// Stage 1 placeholder: confirms the client can reach the API and the database.
export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Health>('/api/health').then(setHealth, (e: Error) => setError(e.message));
  }, []);

  return (
    <main className="container">
      <h1>Task Manager</h1>
      {error && <p className="error">API error: {error}</p>}
      {!error && !health && <p>Checking API…</p>}
      {health && (
        <p>
          API: {health.status} · Database: {health.database}
        </p>
      )}
    </main>
  );
}
