# Veritas B2B Global — Windows Installation Guide

## Prerequisites

Install the following before proceeding.

### 1. Node.js 20+
Download from: https://nodejs.org/en/download  
Choose **Windows Installer (.msi) — LTS version**.  
During setup, tick **"Automatically install the necessary tools"**.

### 2. pnpm
Open **Command Prompt** (Win + R → type `cmd` → Enter) and run:
```
npm install -g pnpm
```

### 3. PostgreSQL 16
Download from: https://www.postgresql.org/download/windows/  
During install:
- Set a password for the `postgres` superuser — **remember it**.
- Keep the default port **5432**.
- Launch **pgAdmin 4** after install (optional, for GUI access).

---

## Setup Steps

### Step 1 — Extract the ZIP
Right-click the downloaded ZIP → **Extract All…** → choose a folder  
(e.g. `C:\Projects\veritas-b2b-global`).

### Step 2 — Create the database
Open **Command Prompt** and run:
```
psql -U postgres -c "CREATE DATABASE veritas;"
```
Enter your postgres password when prompted.

### Step 3 — Configure environment variables
In the project root, copy the example env file:
```
copy .env.example .env
```
Open `.env` in Notepad and fill in:
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/veritas
SESSION_SECRET=any-long-random-string-at-least-32-chars
```
Replace `YOUR_PASSWORD` with the PostgreSQL password you set.

### Step 4 — Install dependencies
In Command Prompt, `cd` into the project folder and run:
```
pnpm install
```

### Step 5 — Push the database schema
```
pnpm --filter @workspace/db run push
```
This creates all tables (users, transactions, chat_messages).

### Step 6 — Seed admin + demo accounts
```
pnpm --filter @workspace/db run seed
```
This creates:
| Email | Password | Role |
|---|---|---|
| hrhnostress@gmail.com | Oladimeji111 | Admin |
| hrhkay99@gmail.com | Oladimeji111 | User |

### Step 7 — Start the application

**Terminal 1 — API server:**
```
pnpm --filter @workspace/api-server run dev
```

**Terminal 2 — Web app:**
```
pnpm --filter @workspace/veritas-web run dev
```

Open your browser at: **http://localhost:5173**

---

## Production Build (optional)

To build optimised bundles:
```
pnpm run build
```
Then start the API server in production mode:
```
node artifacts/api-server/dist/index.mjs
```
And serve the web build with any static file server (e.g. `npx serve artifacts/veritas-web/dist`).

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `pnpm: command not found` | Re-open Command Prompt after running `npm install -g pnpm` |
| `psql: command not found` | Add `C:\Program Files\PostgreSQL\16\bin` to your system PATH |
| `ECONNREFUSED` on API start | Ensure PostgreSQL service is running (Services → postgresql-x64-16 → Start) |
| Port 5173 already in use | Close other dev servers or change `VITE_PORT` in `.env` |
| Images not showing in chat | Uploads are stored in `artifacts/api-server/uploads/` — ensure the folder exists |
