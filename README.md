# Student Task Manager

Student Task Manager is a full-stack task planning application for students. It includes account registration and login, protected dashboard routes, personal task CRUD, search and filters, due-date sorting, and a task progress dashboard.

## Main Features

- Student registration and login
- JWT-protected routes and logout
- Create, view, edit, and delete personal tasks
- Task ownership isolation for each student
- Search by title
- Filter by status and priority
- Sort tasks by due date
- Dashboard totals, status counts, and completion progress
- Loading, empty, validation, and error states
- Responsive desktop, tablet, and mobile styles

## Technologies

| Area | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Frontend tests | Vitest, Testing Library |
| Backend tests | Node.js test runner |

## System Architecture

```text
Browser
  |
  | HTTP/JSON
  v
React/Vite frontend
  |
  | /api requests with bearer JWT
  v
Express backend
  |
  | Mongoose
  v
MongoDB
```

The frontend is served by Vite during development. It sends API requests to `VITE_API_BASE_URL` or `/api` by default. The backend validates requests, authenticates JWTs, scopes task queries to the signed-in user, and persists users and tasks in MongoDB.

## Project Structure

```text
student-task-manager/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── test/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── test/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Requirements

- Node.js 18 or newer
- npm
- MongoDB running locally or a MongoDB Atlas account
- A modern browser

## Installation

Open a terminal in the repository root.

1. Install backend packages:

   ```powershell
   npm --prefix backend install
   ```

2. Install frontend packages:

   ```powershell
   npm --prefix frontend install
   ```

3. Create `backend/.env` from `backend/.env.example`:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

4. Replace the placeholder values in `backend/.env` with your own local MongoDB URI and a long random JWT secret. Do not commit this file.

5. Optional: for a frontend API base URL different from `/api`, create `frontend/.env`:

   ```powershell
   Copy-Item frontend/.env.example frontend/.env
   ```

6. Start the backend:

   ```powershell
   npm --prefix backend run dev
   ```

7. Open a second terminal and start the frontend:

   ```powershell
   npm --prefix frontend run dev
   ```

8. Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

## Environment Variables

### Backend

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | Backend listening port |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS frontend origin |
| `MONGODB_URI` | MongoDB connection URI | Database connection |
| `JWT_SECRET` | Long random secret | Sign and verify JWTs |

`backend/.env.example` contains placeholders only. Never place real credentials in an example or README.

### Frontend

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | Backend API base URL |

Vite variables beginning with `VITE_` are included in the browser bundle. Do not put passwords or JWT secrets in frontend variables.

## API Endpoints

### Authentication

| Method | Endpoint | Protected | Description |
|---|---:|---:|---|
| POST | `/api/auth/register` | No | Register a student |
| POST | `/api/auth/login` | No | Log in and receive a JWT |
| GET | `/api/auth/me` | Yes | Return the authenticated student |

Send protected requests with:

```text
Authorization: Bearer <JWT>
```

### Tasks

| Method | Endpoint | Protected | Description |
|---|---:|---:|---|
| GET | `/api/tasks` | Yes | List tasks owned by the student |
| POST | `/api/tasks` | Yes | Create a task |
| GET | `/api/tasks/:id` | Yes | Get one owned task |
| PUT | `/api/tasks/:id` | Yes | Update one owned task |
| DELETE | `/api/tasks/:id` | Yes | Delete one owned task |

### Health

| Method | Endpoint | Protected | Description |
|---|---:|---:|---|
| GET | `/api/health` | No | Confirm that the backend is running |

## Testing

Run backend tests:

```powershell
npm --prefix backend test
```

Run frontend tests:

```powershell
npm --prefix frontend test
```

Run frontend lint:

```powershell
npm --prefix frontend run lint
```

Create the frontend production bundle:

```powershell
npm --prefix frontend run build
```

The backend test suite uses Node's built-in test runner. The frontend suite uses Vitest and Testing Library.

## Screenshots

Add final screenshots before public submission:

- Registration page:![Registration Page](screenshots%20copy/registration.png)

- Login page:![Login Page](screenshots%20copy/login.png)
- Dashboard with real account data:![ student Dashboard](screenshots%20copy/dashboard.png)
- Task list with search and filters:![Task List](screenshots%20copy/mytask.png)
- add task:![Add Task](screenshots%20copy/addtask.png)

Do not use screenshots containing real passwords, JWTs, MongoDB credentials, or personal account information.

## Deployment Preparation

Suitable beginner-friendly options include:

- Frontend: Vercel or Netlify
- Backend: Render or Railway
- Database: MongoDB Atlas

Before deployment:

1. Create a MongoDB Atlas production cluster or database.
2. Create a database user with the minimum required permissions.
3. Add the backend hosting provider IP or network access rule in Atlas.
4. Set `MONGODB_URI`, `JWT_SECRET`, `PORT`, and `FRONTEND_URL` as environment variables in the backend host.
5. Set `VITE_API_BASE_URL` to the deployed backend `/api` URL during the frontend build.
6. Set CORS `FRONTEND_URL` to the exact deployed frontend origin.
7. Run tests and production builds before publishing.

Do not commit a production `.env`, deploy secrets in source code, or deploy until explicitly approved.

## Known Limitations

- Live visual screenshots have not been captured in the current automated workflow.
- Password reset and email verification are not implemented.
- Task sharing and collaboration are not implemented.
- The JWT is stored in browser `sessionStorage`.
- There is no offline mode or data export.
- MongoDB Atlas network access and hosting environment values must be configured manually.
- No deployment was performed as part of the project work.

## CodeZero Usage

CodeZero was used as a coding assistant during this project. The following activities were actual work performed during this session:

1. **MongoDB integration and model validation**
   - Asked CodeZero to review and continue the Stage 2 MongoDB integration.
   - It verified Mongoose models and startup database connection handling.
   - Result:Backend tests were executed. The final test run reported 19 of 21 tests passing, with two MongoDB persistence tests blocked by Atlas network restrictions.

2. **Authentication and task API verification**
   - Asked CodeZero to inspect and verify registration, login, protected routes, JWT handling, task CRUD, and cross-user task isolation.
   - CodeZero ran the existing backend test suite and confirmed that authenticated task operations are ownership-scoped.
   - Result: Authentication and task API tests were reviewed. Refer to the final test report for the exact passing and blocked test counts.

3. **Frontend workflow verification**
   - Asked CodeZero to run and inspect the frontend test suite for login, logout, protected routes, task CRUD, search, filters, sorting, dashboard statistics, and UI states.
   - CodeZero ran the Vitest suite and also verified the frontend production build and lint result.
   - Result: 9 frontend tests passed across 2 test files; the frontend build and lint passed.

4. **Live database and CORS checks**
   - Asked CodeZero to start the backend, verify the health endpoint and CORS origin, stop it, restart it, and confirm reconnection.
   - Result: MongoDB connected, `/api/health` returned `{"status":"ok"}`, the expected frontend origin was allowed, and the backend remained healthy after restart.

5. **Security review and repository preparation**
   - Asked CodeZero to review authentication, JWT/password handling, task ownership, CORS, environment secrets, and repository ignore rules.
   - It fouNo issues were reported in the security areas reviewed. This does not guarantee that the application is completely vulnerability-free. in the reviewed code and confirmed that the local `.env` was untracked and ignored.
   - CodeZero then added placeholder-only frontend environment documentation and a beginner-friendly repository README.

The project owner will create screenshots, create GitHub and hosting accounts, configure Atlas and deployment secrets, publish, and send the company submission.

**Phase 7 verification note:** The final CodeZero test run reported 19 of 21 backend tests passing. Two MongoDB persistence tests were blocked because the CodeZero testing environment could not access MongoDB Atlas due to network restrictions. The project owner independently confirmed that MongoDB Atlas connects successfully when running the application locally. These two tests remain unverified in the CodeZero environment. Frontend tests, production build, and lint passed according to the final CodeZero report.

## Final Submission Checklist

- [ ] A public GitHub repository has been created
- [ ] Real `.env` files and credentials are not tracked
- [ ] README has no secrets
- [ ] Screenshots are added
- [ ] Backend tests pass
- [ ] Frontend tests pass
- [ ] Frontend build passes
- [ ] Frontend lint passes
- [ ] MongoDB Atlas is configured
- [ ] Frontend and backend are deployed
- [ ] CORS is configured for the deployed frontend
- [ ] Public URL and repository URL are documented
- [ ] Company submission email is prepared and sent
