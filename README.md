# Full Stack Todo List (React + Node.js, TypeScript)

This is a Todo application with user management based on JWT; everything is written in TypeScript, from the front-end side (using React) to the back-end (using Node.js/Express). It features error handling, React Router, global state handled with Zustand, fetching APIs with React Query and validation using Zod, and forms with React Hook Form. The backend logs errors to MongoDB in a collection called `logs`.

Tech Stack:
- Frontend: Vite + React + TypeScript, React Router, Zustand, React Query, Zod, React Hook Form

- Backend: Node.js + Express + TypeScript, Mongoose (MongoDB Atlas), JSON Web Tokens, Zod, bcryptjs

Prerequisites:
- Node.js 18+
- A free MongoDB Atlas cluster (connection string)

Setup:
1. Install dependencies:
- `cd client && npm install`
- `cd ./server && npm install`
2. Set environment variables:
- Server: Copy `server/.env.example` to `server/.env` and set
- `MONGODB_URI` (your Atlas connection URI)
- `JWT_SECRET` (random string)
- `PORT` (optional, defaults `4000`)
- `CLIENT_URL` (default `http://localhost:5173`)
- Client: cp client/.env.example client/.env and verify:
- `VITE_API_BASE=http://localhost:4000/api`
3. Run the apps:
- Backend: `cd server && npm run dev` starts Express on `http://localhost:4000`
- Frontend: `cd client && npm run dev` (runs Vite on `http://localhost:5173`)

Features:
- User Management (JWT)
- Sign Up (`POST /api/auth/signup`)
- Login (`POST /api/auth/login`)
- Forgot Password (`POST /api/auth/forgot`) - stores a short-lived reset token on the user
- Reset Password (`POST /api/auth/reset`) - accepts token + new password
- Todo Management
- List (`GET /api/todos`)
- Create (`POST /api/todos`)
- Update (`PATCH /api/todos/:id`)
- Delete (`DELETE /api/todos/:id`)
- Toggle completion (via `PATCH`)

Frontend Structure:
- Providers in `src/main.tsx`:
- `QueryClientProvider` (React Query)
- `BrowserRouter` (React Router)
- Routing in `src/App.tsx`:
- `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/todos`
- Redirects to `/todos` when authenticated, otherwise `/login`
- Global auth state in `src/store/auth.ts` (Zustand with localStorage persistence)
- API helper in `src/api/http.ts` adds `Authorization` and validates responses with Zod
- Schemas in `src/schemas/*` for auth and todos
- Forms use React Hook Form + Zod resolvers

Backend Structure:
- `src/index.ts` – Express app, CORS, JSON parser, routes, MongoDB connection
- Models: `User`, `Todo`, `Log` (Mongoose)
- Middleware:
   `requireAuth` – validates JWT and attaches `userId`
   `errorLogger` – writes errors to `logs` collection
   `errorHandler` – returns consistent JSON error payloads
- Routes:
   `/api/auth/*` – signup, login, forgot, reset
   `/api/todos/*` – authenticated CRUD for todos

Scripts: 
- Frontend: `npm run dev` (Vite dev server)
- Backend: 
    `npm run dev` (ts-node-dev) 
    `npm run build` (tsc)  
    `npm run start` (runs compiled JS)

## Production Scaling
- Deploy behind a reverse proxy with TLS termination (`nginx`, `Traefik`) and configure `CLIENT_URL` and `VITE_API_BASE` for environment-specific domains.
- Add centralized validation via Zod schemas at the boundary; return consistent error shapes and correlation IDs; stream errors to an observability stack (e.g., `Winston` + `Loki`/`ELK`).
- Scale the DB with proper indexes (email, userId on todos), pagination for lists, and connection pooling; consider read replicas and caching hot reads via Redis.
- Split services when needed: auth service, todo service; expose versioned APIs (`/api/v1`) and contract using OpenAPI; use CI/CD to run tests, lint, and typecheck per service.
- Containerize (`Docker`) and orchestrate (`Kubernetes`) for horizontal scaling; use health checks on `GET /api/health` and rolling updates.
- Protect secrets via a secrets manager (Vault/Cloud KMS) and environment-based configs; never hardcode secrets.
