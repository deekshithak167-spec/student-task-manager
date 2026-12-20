# StudyFlow frontend

## Run locally

1. Configure `backend/.env` with the MongoDB URI and JWT secret from `backend/.env.example`, then start the backend from the repository root with `npm --prefix backend run dev`.
2. Install frontend packages with `npm --prefix frontend install`.
3. Start Vite with `npm --prefix frontend run dev` and open the local URL it prints. The development server proxies `/api` requests to `http://localhost:5000`.

The frontend stores the backend's bearer token in `sessionStorage` for the current tab. For a deployment with a separately hosted API, set `VITE_API_BASE_URL` to the backend API base URL during the frontend build.

## Checks

- `npm --prefix frontend test` runs the frontend component tests.
- `npm --prefix frontend run lint` checks frontend source.
- `npm --prefix frontend run build` creates the production bundle.
- `npm --prefix backend test` runs the backend API and MongoDB tests.
