import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/signin', { replace: true });
  }

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <Link to="/tasks" className="brand">
            Task Manager
          </Link>
          {user && (
            <div className="header-user">
              <span className="muted">{user.name ?? user.email}</span>
              <button type="button" className="btn btn-secondary" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
