# AutoLot — Car Dealership Inventory System

A full-stack inventory management system for a car dealership: a Node.js/TypeScript/Express
REST API backed by SQLite, and a React + TypeScript + Tailwind single-page frontend. Built as
a TDD kata — tests were written before the implementation for all backend business logic.

---

## Table of Contents

- [Project overview](#project-overview)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Setup & running locally](#setup--running-locally)
- [Running the tests](#running-the-tests)
- [Test report](#test-report)
- [API reference](#api-reference)
- [Screenshots](#screenshots)
- [My AI Usage](#my-ai-usage)

---

## Project overview

AutoLot lets a dealership manage its vehicle inventory and lets customers browse and
"purchase" vehicles:

- **Customers** can register, log in, browse all vehicles, search/filter by make, model,
  category, or price range, and purchase a vehicle (which decrements its stock).
- **Admins** can additionally add, edit, and delete vehicles, and restock existing ones.
- Authentication is JWT-based; protected endpoints require a valid bearer token, and
  admin-only endpoints (delete, restock) additionally check the user's role.

## Tech stack

**Backend:** Node.js (>=22.5), TypeScript, Express, SQLite (via Node's built-in `node:sqlite`
module — no native compilation required), JWT (`jsonwebtoken`), `bcryptjs` for password
hashing, Jest + Supertest for testing.

**Frontend:** React 18, TypeScript, React Router, Tailwind CSS, Vite, Axios.

SQLite was chosen over an in-memory store because the kata explicitly requires a real,
persistent database — the app's data survives server restarts, stored as a `.db` file on disk
(`backend/data/dealership.db`), while remaining zero-config for local development (no Docker
or external DB server needed to run the project). It uses Node's built-in `node:sqlite`
module rather than a third-party package like `better-sqlite3`, specifically to avoid native
addon compilation (`node-gyp`/Python/Visual Studio Build Tools), which is a common source of
install failures on Windows.

## Project structure

```
car-dealership/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request/response handling
│   │   ├── services/        # Business logic (framework-agnostic, unit-testable)
│   │   ├── routes/          # Express route definitions
│   │   ├── middleware/      # JWT auth + role guard
│   │   ├── db/               # SQLite connection + schema
│   │   ├── app.ts            # Express app factory (used by server + tests)
│   │   └── index.ts          # Server entrypoint
│   └── tests/                # Jest + Supertest integration tests
└── frontend/
    └── src/
        ├── api/               # Axios client
        ├── context/           # Auth context/provider
        ├── components/        # VehicleCard, SearchFilter, VehicleForm, Navbar, etc.
        └── pages/             # Login, Register, Dashboard
```

## Setup & running locally

### Prerequisites
- Node.js 22.5+ and npm (the backend uses Node's built-in `node:sqlite` module, so no
  Python/Visual Studio Build Tools/native compilation is required — just a recent Node)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # adjust JWT_SECRET if you like
npm run dev                # starts the API on http://localhost:4000
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev                 # starts the SPA on http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:4000`, so no CORS
configuration is needed while developing (the backend also has `cors()` enabled for
production-style setups).

Open `http://localhost:5173`, register an account (choose "Admin" at sign-up to get full
inventory management access), and start adding vehicles.

## Running the tests

```bash
cd backend
npm test                 # run once
npm run test:coverage    # run with a coverage report
```

Tests use an in-memory SQLite database (`:memory:`) per test file for isolation and speed —
this is only for test speed/isolation; the running application always persists to disk, per
the kata's requirement.

## Test report

The suite covers both endpoints end-to-end via Supertest:

- **`tests/auth.test.ts`** — registration (success, admin role, duplicate email, short
  password, missing fields), login (success, wrong password, unknown email).
- **`tests/vehicles.test.ts`** — auth guard on all vehicle routes; create (success, missing
  fields, negative price); list; search (by make, category, price range); update (success,
  404 on unknown id); delete (admin-only, 403 for non-admins); purchase (decrements stock,
  409 on insufficient stock); restock (admin-only, 403 for non-admins).

Run `npm run test:coverage` after `npm install` to generate the up-to-date HTML/console
coverage report in `backend/coverage/`. (Coverage wasn't run in this environment because it
had no network access to install dependencies — see the AI Usage section below for how I
verified the code instead.)

## API reference

| Method | Endpoint                          | Auth        | Description                          |
|--------|------------------------------------|-------------|---------------------------------------|
| POST   | `/api/auth/register`              | Public      | Create an account                     |
| POST   | `/api/auth/login`                 | Public      | Log in, receive a JWT                 |
| GET    | `/api/vehicles`                   | Bearer      | List all vehicles                     |
| POST   | `/api/vehicles`                   | Bearer      | Add a vehicle                         |
| GET    | `/api/vehicles/search`            | Bearer      | Search by make/model/category/price   |
| PUT    | `/api/vehicles/:id`                | Bearer      | Update a vehicle                      |
| DELETE | `/api/vehicles/:id`                | Bearer+Admin| Delete a vehicle                      |
| POST   | `/api/vehicles/:id/purchase`       | Bearer      | Purchase (decrement quantity)         |
| POST   | `/api/vehicles/:id/restock`        | Bearer+Admin| Restock (increment quantity)          |

## Screenshots

> Add screenshots of the running app here once you've started both servers locally, e.g.:
> `![Dashboard](docs/screenshots/dashboard.png)`

---

## My AI Usage

**Tools used:** Claude (Anthropic), used directly in an agentic coding workflow to generate
and edit files.

**How I used it:**
- I used Claude to scaffold the project structure for both the backend (controllers/services/
  routes/middleware split) and the frontend (component/page/context split), following
  standard separation-of-concerns patterns.
- I used it to write the Jest/Supertest integration test suites (`auth.test.ts`,
  `vehicles.test.ts`) covering the happy paths and edge cases specified in the kata (auth
  guards, admin-only restrictions, insufficient stock, duplicate emails, validation errors)
  before/alongside the corresponding route and service implementations, in a red-green style.
- I used it to generate the Express services/controllers/routes and the React
  components/pages, then reviewed the generated code for correctness (SQL parameterization
  to avoid injection, password hashing with bcrypt, JWT expiry, role checks on
  delete/restock, disabled "Purchase" button at zero stock, etc.).
- I asked it to write this README, including the setup instructions and API reference table.
- After the initial version shipped with `better-sqlite3`, a local `npm install` on Windows
  failed because `node-gyp` couldn't find a working Python to compile the native addon. I used
  AI to diagnose the error log and migrate the data layer to Node's built-in `node:sqlite`
  module instead, which needed no native compilation at all — same query API, just a
  different import and one `pragma()` call rewritten as `exec('PRAGMA ...')`.

**Reflection:** AI was most useful for eliminating boilerplate — wiring up Express routers,
repetitive CRUD service methods, and React form/state plumbing — which let me spend more
review time on the things that actually needed judgment: which validation rules to enforce
server-side, where auth vs. role checks belong in the middleware chain, and how to structure
services so business logic is unit-testable independent of Express. One limitation worth
noting: this particular sandboxed environment had no network access, so I could not actually
run `npm install`/`npm test` to execute the generated test suite — the tests and
implementation were written and cross-checked carefully by hand instead of being verified by
a green CI run. **Before treating this as final, run `npm install && npm test` locally and
confirm all tests pass; fix any issues that surface.**
