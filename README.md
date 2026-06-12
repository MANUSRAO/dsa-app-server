# DSA Spaced Repetition Backend

Express REST API for the DSA Spaced Repetition app. Owns all problem data and the
spaced-repetition logic, gated behind a shared password. Persists to a JSON file
on disk (no external database).

> Frontend lives in a separate repo (`dsa-app-client`).

## Structure

```
src/
├── index.js                 # app entry + middleware + cron startup
├── config.js                # env-driven config (password, port, data dir, cron)
├── store.js                 # JSON file persistence
├── sessions.js              # in-memory session tokens
├── backup.js                # nightly dated JSON backups (node-cron)
├── spacedRepetition.js      # authoritative stage/next-review logic
├── middleware/auth.js       # Bearer-token gate
└── routes/
    ├── auth.js
    └── problems.js
```

## Running locally

```bash
npm install
APP_PASSWORD=your-password npm start   # http://localhost:4000
```

## Configuration (env vars)

| Var            | Default        | Purpose                                                       |
| -------------- | -------------- | ------------------------------------------------------------- |
| `APP_PASSWORD` | `dsa-admin`    | Shared password required to log in.                           |
| `PORT`         | `4000`         | Port to listen on.                                            |
| `DATA_DIR`     | `./data`       | Where `db.json` and `backups/` are written.                   |
| `BACKUP_CRON`  | `0 0 * * *`    | Cron for the nightly backup (midnight).                       |

See [.env.example](.env.example).

## Deploying on Railway (or any ephemeral host)

The container filesystem is **ephemeral** — wiped on every deploy and restart. To
keep data:

1. Add a **Volume** to the service, mounted at e.g. `/data`.
2. Set `DATA_DIR=/data` so `db.json` and the nightly backups land on the volume.
3. Set `APP_PASSWORD`.

Without `DATA_DIR` pointing at a volume, all problems are lost on every
deploy/restart.

> The volume has no snapshots and the backups sit on that same volume, so they
> guard against in-app mistakes (bad import / accidental delete), not volume loss.
> For true durability, ship backups off-box (object storage / private git / email).

## API

All `/api/problems*` routes require `Authorization: Bearer <token>` from login.

| Method | Endpoint                      | Purpose                          |
| ------ | ----------------------------- | -------------------------------- |
| POST   | `/api/auth/login`             | `{ password }` → `{ token }`     |
| GET    | `/api/auth/session`           | validate token (401 if invalid)  |
| POST   | `/api/auth/logout`            | invalidate token                 |
| GET    | `/api/health`                 | health check                     |
| GET    | `/api/problems`               | list                             |
| POST   | `/api/problems`               | create / replace (by link)       |
| PUT    | `/api/problems/:id`           | update                           |
| POST   | `/api/problems/:id/review`    | `{ remembered }` → advance stage |
| DELETE | `/api/problems/:id`           | delete                           |
| POST   | `/api/problems/import`        | `{ problems: [] }` merge by link |
