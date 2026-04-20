# Running the Project Locally (Without Docker Compose)

This guide explains how to run the **demo-wm-instana** stack locally: a React frontend, Node.js/Express backend, and PostgreSQL database.

## Prerequisites

Install the following tools before starting:

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 20+ | [nodejs.org](https://nodejs.org) |
| npm | 9+ | Bundled with Node.js |
| PostgreSQL | 16 | [postgresql.org](https://www.postgresql.org/download/) |

Verify your installations:

```bash
node --version   # should be v20.x.x or higher
npm --version
psql --version   # should be 16.x
```

---

## Step 1: Set Up the Database

Start your local PostgreSQL service, then create the database and user:

```bash
# Start PostgreSQL (command varies by OS)
# macOS (Homebrew):   brew services start postgresql@16
# Ubuntu/Debian:      sudo systemctl start postgresql
# Fedora/RHEL:        sudo systemctl start postgresql

# Open a PostgreSQL shell
psql -U postgres

# Inside psql, run:
CREATE DATABASE demo_store;
\q
```

The default credentials used by this project are:
- **User:** `postgres`
- **Password:** `postgres`
- **Database:** `demo_store`
- **Port:** `5432`

If your local `postgres` user has a different password, update `DATABASE_URL` in `server/.env` accordingly.

---

## Step 2: Configure the Backend

Navigate to the `server` directory and set up the environment file:

```bash
cd server
cp .env.example .env
```

Open `server/.env` and verify the values. For a default local PostgreSQL setup, it should look like this:

```env
PORT=3001
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/demo_store?schema=public"
INSTANA_ACCESS_KEY_ID=""
INSTANA_WRITE_KEY=""
INSTANA_AGENT_HOST=""
INSTANA_AGENT_PORT=42699
INSTANA_ENABLED=true
```

> **Note on Instana:** The `@instana/collector` package is initialized in the backend. If you do not have an Instana agent running locally, the app will still function — traces simply will not be reported. Leave the Instana env vars empty if not using it.

---

## Step 3: Fix the Frontend Proxy

The Vite dev server is configured to proxy API requests to `http://backend:3001` (the Docker service hostname). For local development, change this to `localhost`.

Open `client/vite.config.js` and update the proxy target:

```js
// Before (Docker hostname):
target: 'http://backend:3001',

// After (localhost):
target: 'http://localhost:3001',
```

---

## Step 4: Install Dependencies and Run the Database Migration

In the `server` directory, install packages and run the Prisma migration to create the database schema:

```bash
# From the server/ directory
npm install
npx prisma migrate dev --name init
```

The migration creates the `Supplier` and `PurchaseOrder` tables in your `demo_store` database.

---

## Step 5: Start the Backend

Still in the `server` directory, start the Express API server:

```bash
npm run dev
```

The backend will start on **http://localhost:3001**. Verify it is running:

```bash
curl http://localhost:3001/health
# Expected: {"status":"ok","service":"purchase-orders-api"}
```

---

## Step 6: Start the Frontend

Open a **new terminal**, navigate to the `client` directory, install packages, and start the Vite dev server:

```bash
cd client
npm install
npm run dev
```

The frontend will start on **http://localhost:3000**.

Open your browser and go to **http://localhost:3000** to use the application.

---

## Running Order Summary

Always start services in this order:

1. **PostgreSQL** — must be running before the backend starts
2. **Backend** (`server/`) — must be running before the frontend makes API calls
3. **Frontend** (`client/`) — can be started after the backend is up

---

## Service Ports Reference

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001 |
| Backend Health | http://localhost:3001/health |
| PostgreSQL | localhost:5432 |

---

## Troubleshooting

**`npx prisma migrate dev` fails — cannot connect to database**
- Ensure PostgreSQL is running and the `demo_store` database exists.
- Check that `DATABASE_URL` in `server/.env` uses `localhost` (not `db`).

**Frontend shows network errors or blank data**
- Confirm the backend is running on port 3001.
- Confirm `client/vite.config.js` proxy target is `http://localhost:3001` (not `http://backend:3001`).

**Port already in use**
- Check for processes using the port: `lsof -i :3001` or `lsof -i :3000`
- Kill the conflicting process or change the port in `server/.env` (`PORT`) and `client/vite.config.js` (`port`).

**`openssl` errors during `npm install` on the backend**
- The Docker setup installs `openssl` via `apk`. On most systems it is pre-installed. If you get an error, install it via your OS package manager:
  ```bash
  # Ubuntu/Debian
  sudo apt-get install openssl
  # macOS (Homebrew)
  brew install openssl
  ```
