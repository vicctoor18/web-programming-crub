# Task Manager — Full-Stack CRUD

A full-stack web application where authenticated users create, read, update and delete their own tasks.
Each task can belong to one of the user's categories.

> Status: **stage 2** (REST API with CRUD endpoints and validation). See [Roadmap](#roadmap).

## Tech stack

| Layer          | Technology                                                     |
| -------------- | -------------------------------------------------------------- |
| Frontend       | React + Vite + TypeScript, React Router                        |
| Backend        | Node.js + Express 5 + TypeScript                               |
| Database       | **PostgreSQL**                                                 |
| ORM            | Prisma (Prisma Migrate)                                        |
| Authentication | Auth.js (`@auth/express`), email + password hashed with bcrypt |
| Validation     | Zod                                                            |
| Code quality   | ESLint + Prettier                                              |

## Project structure

```
.
├── client/                 # React app (Vite)
│   └── src/
│       ├── api/            # API client functions
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── main.tsx
├── server/                 # Express app
│   ├── prisma/
│   │   ├── schema.prisma   # Data model
│   │   ├── migrations/
│   │   └── seed.ts         # Demo data
│   └── src/
│       ├── config/         # env, Prisma client, Auth.js config
│       ├── middleware/     # auth guard, error handler, validation
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── app.ts
│       └── index.ts
├── .env.example
└── README.md
```

## Data model

- **User**: plus the Auth.js models `Account`, `Session` and `VerificationToken`.
- **Task** (main resource): `id`, `title` (required), `description` (optional), `status` (`TODO` | `IN_PROGRESS` | `DONE`), `dueDate` (optional), `createdAt`, `updatedAt`, `userId` (owner), `categoryId` (optional).
- **Category** (bonus): `id`, `name` (unique per user), `color`, `userId`. One category has many tasks.

## Prerequisites

- Node.js 20+ and npm
- PostgreSQL 14+ running locally

## Installation

```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Create the database user and database (once)
sudo -u postgres psql -c "CREATE ROLE crud_app LOGIN PASSWORD 'crud_app' CREATEDB;"
sudo -u postgres psql -c "CREATE DATABASE crud_app OWNER crud_app;"
```

Alternatively, run `bash server/prisma/setup-db.sh`, which does the same and can be run again safely.

`CREATEDB` is needed because `prisma migrate dev` creates a temporary shadow database.

## Environment variables

Copy the example file into the server folder and fill it in:

```bash
cp .env.example server/.env
```

| Variable       | Description                                                              |
| -------------- | ------------------------------------------------------------------------ |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma                              |
| `AUTH_SECRET`  | Secret used by Auth.js to sign sessions (`openssl rand -base64 33`)      |
| `CLIENT_URL`   | Origin of the React app, used for CORS (default `http://localhost:5173`) |
| `PORT`         | API port (default `4000`)                                                |

Secrets are never committed: `.env` is in `.gitignore`.

## Database: migrations and seed

```bash
cd server
npm run db:migrate   # prisma migrate dev: creates the tables
npm run db:seed      # demo data
```

The seed creates two demo users (password `demo1234`), each with 3 categories:

| Email                | Tasks |
| -------------------- | ----- |
| `demo@example.com`   | 12    |
| `second@example.com` | 3     |

## Running the app

```bash
# Terminal 1: API on http://localhost:4000
cd server && npm run dev

# Terminal 2: React app on http://localhost:5173
cd client && npm run dev
```

In development, Vite forwards `/api` and `/auth` to the API, so the browser sees a single origin.

## API endpoints

| Method | Endpoint         | Description                                                          | Auth |
| ------ | ---------------- | -------------------------------------------------------------------- | ---- |
| GET    | `/api/health`    | API and database status                                              | No   |
| GET    | `/api/items`     | List the current user's tasks (pagination, search, filters, sorting) | Yes  |
| GET    | `/api/items/:id` | Get one task                                                         | Yes  |
| POST   | `/api/items`     | Create a task                                                        | Yes  |
| PUT    | `/api/items/:id` | Replace a task's editable fields (`title` required)                  | Yes  |
| PATCH  | `/api/items/:id` | Update only the fields sent                                          | Yes  |
| DELETE | `/api/items/:id` | Delete a task                                                        | Yes  |

**Authentication (Auth.js, mounted at `/auth`).** Sessions are JWTs stored in an HttpOnly cookie (the Credentials provider requires the JWT strategy). Protected routes check the session with `getSession` in `server/src/middleware/requireUser.ts`.

| Method | Endpoint                     | Description                                                                     |
| ------ | ---------------------------- | ------------------------------------------------------------------------------- |
| GET    | `/auth/csrf`                 | CSRF token required by the POST endpoints below                                 |
| POST   | `/auth/callback/credentials` | Sign in (form fields: `csrfToken`, `email`, `password`, optional `callbackUrl`) |
| GET    | `/auth/session`              | Current session (`{ user: { id, name, email } , expires }`) or `null`           |
| POST   | `/auth/signout`              | Sign out (form field: `csrfToken`)                                              |

After sign-in, Auth.js redirects to `callbackUrl` only if it points to the API or to `CLIENT_URL`. Wrong credentials redirect with `?error=CredentialsSignin`.

**Query parameters of `GET /api/items`:**

| Parameter    | Default     | Description                                              |
| ------------ | ----------- | -------------------------------------------------------- |
| `page`       | `1`         | Page number (1-based)                                    |
| `pageSize`   | `10`        | Items per page (1–50)                                    |
| `search`     | —           | Case-insensitive search in the title                     |
| `status`     | —           | `TODO`, `IN_PROGRESS` or `DONE`                          |
| `categoryId` | —           | Only tasks of this category                              |
| `sortBy`     | `createdAt` | `createdAt`, `updatedAt`, `title`, `dueDate` or `status` |
| `order`      | `desc`      | `asc` or `desc`                                          |

Response: `{ "data": [...], "page": 1, "pageSize": 10, "total": 12, "totalPages": 2 }`. Each task includes its `category` (`id`, `name`, `color`) or `null`.

**Body of `POST` / `PUT` / `PATCH`:**

```json
{
  "title": "Finish the report",
  "description": "Optional, max 2000 characters (or null)",
  "status": "TODO",
  "dueDate": "2026-12-08",
  "categoryId": "id of one of your categories (or null)"
}
```

Only these fields are accepted: any other key (for example `userId`) is rejected with 400, which prevents mass assignment.

**Status codes and errors.** Errors are always JSON: `{ "error": "message" }`. Validation errors add `details: [{ field, message }]`.

| Code | When                                                                       |
| ---- | -------------------------------------------------------------------------- |
| 200  | Successful read or update                                                  |
| 201  | Task created                                                               |
| 204  | Task deleted (empty body)                                                  |
| 400  | Invalid body or query, malformed JSON, or a `categoryId` that is not yours |
| 401  | No valid session                                                           |
| 403  | The task belongs to another user                                           |
| 404  | The task or the route does not exist                                       |
| 500  | Unexpected server error                                                    |

## Scripts

| Folder         | Script                                         | Description               |
| -------------- | ---------------------------------------------- | ------------------------- |
| server         | `npm run dev`                                  | Start the API with reload |
| server         | `npm run db:migrate` / `db:seed` / `db:studio` | Prisma                    |
| server, client | `npm run lint` / `npm run format`              | ESLint / Prettier         |
| client         | `npm run dev` / `npm run build`                | Vite                      |

## Roadmap

- [x] 1. Project setup, database connection, Prisma schema, seed
- [x] 2. Express API with CRUD endpoints and validation
- [x] 3. Auth.js integration and route protection
- [ ] 4. React app: routing, sign-in, list and detail pages
- [ ] 5. Create/edit/delete forms, search, sorting, pagination
- [ ] 6. Polish, error handling, documentation
