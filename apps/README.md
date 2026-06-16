# CloudNest Console

A web UI for this LocalStack backend, modeled on the AWS Management Console.
Browse and modify resources across 35 emulated services from the browser.

```
Browser ──/api──► Vite dev server ──proxy──► console-bff (Express) ──AWS SDK v3──► LocalStack :4566
 :5173                                          :4000                                (test/test creds)
```

The browser does not call LocalStack directly. LocalStack's CORS check returns
403 to dev origins, so all AWS calls go through the BFF. The BFF holds the
dummy `test/test` credentials server-side and exposes a REST API under `/api`.

## Quick start

From the repo root:

```bash
./apps/console.sh up
```

This builds the images (which installs dependencies for the BFF and frontend)
and starts LocalStack, the BFF, and the frontend together. The first run takes
a few minutes while images build; later runs are faster.

When the containers are up, open:

| URL                              | What                              |
|----------------------------------|-----------------------------------|
| http://localhost:5173            | CloudNest Console (open this)     |
| http://localhost:4000/api/health | BFF health (proxies LocalStack)   |
| http://localhost:4566            | LocalStack gateway (AWS endpoint) |

Source for both apps is bind-mounted into the containers, so editing files on
the host hot-reloads inside Docker (file polling is enabled).

## console.sh commands

| Command                     | What it does                                       |
|-----------------------------|----------------------------------------------------|
| `./apps/console.sh up`      | Build images and start all three services          |
| `./apps/console.sh up -d`   | Same, detached (runs in the background)            |
| `./apps/console.sh down`    | Stop and remove the containers                      |
| `./apps/console.sh logs`    | Follow logs from all three services                |
| `./apps/console.sh restart` | Restart the BFF and frontend (leaves LocalStack up)|
| `./apps/console.sh rebuild` | Rebuild images from scratch (no cache)             |
| `./apps/console.sh clean`   | Stop and remove containers plus volumes            |
| `./apps/console.sh status`  | Show container status                              |
| `./apps/console.sh help`    | Print usage                                        |

The script always passes both compose files
(`docker-compose.yml` and `docker-compose.console.yml`), so it works whether or
not a `.env` is present.

## Run with docker compose directly

If you would rather not use the script:

```bash
docker compose -f docker-compose.yml -f docker-compose.console.yml up
```

Or copy `.env.example` to `.env` (it sets `COMPOSE_FILE` to both files) and run:

```bash
cp .env.example .env
docker compose up
```

## Run without Docker

Run LocalStack in Docker and the two apps on the host:

```bash
# terminal 1 — LocalStack
docker compose -f docker-compose.yml up

# terminal 2 — BFF (talks to localhost:4566)
cd apps/console-bff && npm install && npm run dev

# terminal 3 — frontend (proxies /api to localhost:4000)
cd apps/console-frontend && npm install && npm run dev
```

## Features

All 35 services in the registry get auto-generated list, detail, and create
pages backed by generic List / Create / Get / Delete calls. Six services have
deeper, custom pages:

- **S3** — browse buckets and objects by prefix, upload objects, download and
  preview objects through presigned URLs, delete objects.
- **DynamoDB** — view table details, scan and read items, add items, delete
  items.
- **SQS** — send messages, poll and receive messages, purge a queue.
- **SNS** — view topics and publish messages.
- **Lambda** — list functions, create a function, view and update
  configuration, invoke and see the response.
- **CloudWatch Logs** — list log groups and streams, tail events.

The frontend also includes a sidebar of all services, breadcrumbs, light and
dark themes, a region menu, a connection panel with copyable code snippets, and
a Cmd/Ctrl-K command palette.

## Project layout

```
apps/
  console.sh              control script (build + run all three)
  console-bff/            Express + AWS SDK v3 API
    src/registry/         maps /api/:service/:resource to SDK commands
    src/routes/custom/    deep routes (s3, sqs, sns, lambda, dynamodb, logs)
    src/aws/              AWS SDK client factory
  console-frontend/       React + TypeScript + Vite + Tailwind
    src/registry/         describes all 35 services for the generic pages
    src/features/         custom pages for the six deep services
    src/components/       UI and layout components
    src/pages/            generic list/detail pages and dashboard
docker-compose.console.yml  adds the BFF + frontend on top of LocalStack
.env.example                sets COMPOSE_FILE so `docker compose up` includes both files
```

## npm scripts

Both apps share the same script names:

| Script              | console-bff                  | console-frontend         |
|---------------------|------------------------------|--------------------------|
| `npm run dev`       | nodemon (watch + restart)    | vite dev server          |
| `npm run build`     | `tsc` to `dist/`             | `tsc -b && vite build`   |
| `npm run typecheck` | `tsc --noEmit`               | `tsc -b --noEmit`        |
| `npm start`         | `node dist/index.js`         | (use `npm run preview`)  |

## Adding a service

1. **BFF**: add a mapping in `apps/console-bff/src/registry/index.ts` (List,
   Create, Get, Delete commands) and register its client in
   `apps/console-bff/src/aws/clientFactory.ts`.
2. **Frontend**: add a `ServiceDefinition` in
   `apps/console-frontend/src/registry`. It appears in the sidebar and gets the
   generic CRUD pages automatically. Add a page under `src/features/<service>/`
   only when you want a deeper UI.
