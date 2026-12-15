# MediCart

A small online pharmacy: a React web frontend, a Node.js REST API and a PostgreSQL database.

| Folder | Contents |
| --- | --- |
| `api/` | Express API, SQL migrations, unit and integration tests |
| `web/` | React frontend built with Vite, component tests |

## Run it locally

You need Node.js 22 or later and PostgreSQL.

1. Create two databases, `medicart` and `medicart_test`.
2. Copy `api/.env.example` to `api/.env` and put in your database password.
3. In `api/`, run `npm ci`, then `npm run migrate`, then `npm run dev`.
4. In a second terminal, in `web/`, run `npm ci`, then `npm run dev`.
5. Open http://localhost:5173.

## Commands

| Command | `api/` | `web/` |
| --- | --- | --- |
| `npm run lint` | Check the code | Check the code |
| `npm test` | Unit and integration tests | Component tests |
| `npm run build` | Not needed | Build the site into `dist/` |

In `api/`, `npm run test:unit` needs no database. `npm run test:integration` uses `TEST_DATABASE_URL` and empties its orders table.

## API

| Request | Purpose |
| --- | --- |
| `GET /api/health` | Database status and running version |
| `GET /api/products` | Product list |
| `POST /api/orders` | Checkout |

## API settings

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `TEST_DATABASE_URL` | Database for the integration tests |
| `PORT` | API port, 3000 by default |
| `APP_VERSION` | Version shown by the health check and the site footer |
