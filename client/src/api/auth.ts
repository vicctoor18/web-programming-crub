// Client side of Auth.js (@auth/express mounted at /auth on the server).

export type SessionUser = { id: string; name?: string | null; email?: string | null };

/** Returns the signed-in user, or null when there is no session. */
export async function getSession(): Promise<SessionUser | null> {
  const res = await fetch('/auth/session', { credentials: 'include' });
  if (!res.ok) throw new Error(`Could not load session (${res.status})`);
  const body = await res.json();
  return body?.user ?? null;
}

async function getCsrfToken(): Promise<string> {
  const res = await fetch('/auth/csrf', { credentials: 'include' });
  const body = await res.json();
  return body.csrfToken;
}

/**
 * Posts a form to an Auth.js action. The `X-Auth-Return-Redirect` header makes Auth.js
 * answer with JSON `{ url }` instead of a 302, so fetch does not follow redirects.
 */
async function postAuthForm(path: string, fields: Record<string, string>): Promise<string> {
  const csrfToken = await getCsrfToken();
  const res = await fetch(path, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-Auth-Return-Redirect': '1',
    },
    body: new URLSearchParams({ ...fields, csrfToken }),
  });
  const body = await res.json().catch(() => ({}));
  return body.url ?? '';
}

/** Throws with a readable message when the credentials are wrong. */
export async function signIn(email: string, password: string): Promise<void> {
  const url = await postAuthForm('/auth/callback/credentials', { email, password });
  if (url.includes('error=')) throw new Error('Invalid email or password');
}

export async function signOut(): Promise<void> {
  await postAuthForm('/auth/signout', {});
}
