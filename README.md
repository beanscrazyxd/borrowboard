# BorrowBoard

A shared equipment ledger for studios and teams. BorrowBoard tracks how many units of each item are available, who has checked them out, and when they are due back.

![BorrowBoard inventory dashboard](docs/inventory.jpg)

## Features

- View inventory totals and availability by item.
- Search by equipment name, category, or location and filter by category.
- Add equipment with a location, category, and unit count.
- Lend available units to a named borrower with a due date.
- Review loan history and return a loan to restore its units.
- Receive clear validation and error messages when an operation cannot be completed.

## Technology

MongoDB and Mongoose store the ledger. Express 5 and Node.js expose the API. React and Vite power the interface. Zod validates requests. Vitest and Supertest exercise the API against a temporary MongoDB instance. Playwright provides an optional browser smoke test.

## Architecture

```text
React interface → HTTP /api/items → Express routes → lending service → Mongoose → MongoDB
```

- `client/src` contains the interface, API client, and reusable components.
- `server/routes` validates requests and returns HTTP responses.
- `server/services` implements borrowing and returning.
- `server/models` defines the MongoDB documents.
- `server/tests` contains integration tests.
- `scripts` contains sample data, a temporary demo, and browser tests.

Each item stores its loan history. Borrowing checks availability and decreases stock in one MongoDB update. Returning checks that the loan is still active and restores stock in one update. Concurrent requests therefore cannot lend more units than are available or return the same loan twice.

## Quick demo

Use Node.js 22 or newer. The demo starts an isolated, temporary MongoDB instance and loads sample inventory. The MongoDB binary may be downloaded on first use.

```bash
npm ci
npm run demo
```

Open http://127.0.0.1:4100. Demo data is discarded when the process stops.

## Persistent development setup

Install MongoDB locally or obtain a MongoDB connection URI. Then run

```bash
npm ci
cp .env.example .env
# Set MONGODB_URI in .env to your MongoDB connection URI.
npm run seed
npm run dev
```

Open the Vite URL printed in the terminal, normally http://localhost:5173. The API listens on port 4000. The seed command inserts missing sample items without replacing existing ones.

For a production build served by Express

```bash
npm run build
npm start
```

Open http://localhost:4000 unless `PORT` is set. The Vite development proxy expects port 4000. Change `vite.config.js` if using another API port during development.

## Walkthrough

1. Select **Add equipment**, enter a name and location, choose a category and total units, then save.
2. Select **Lend** on an item, enter a borrower, quantity and due date, then confirm.
3. Observe the available count decrease. Open **Loan activity** to see the new loan.
4. Select **Return** on the loan. Its status becomes Returned and the units are available again.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Process health |
| GET | `/api/items` | List items and their loans |
| POST | `/api/items` | Create equipment |
| POST | `/api/items/:itemId/loans` | Record a loan |
| POST | `/api/items/:itemId/loans/:loanId/return` | Return a loan |

Example item body

```json
{"name":"Field camera","category":"Camera","total":3,"location":"Studio A"}
```

Example loan body

```json
{"borrower":"Alex Morgan","quantity":1,"dueAt":"2099-12-31"}
```

Invalid requests return 400, missing items return 404, and unavailable stock or repeated returns return 409. Errors have an `error` message.

## Tests

```bash
npm run lint
npm test
npm run build
```

The integration suite starts a temporary MongoDB instance. It covers item creation, loans, returns, validation, missing items, and concurrent borrowing and returning.

For the browser smoke test, install Chromium first

```bash
npx playwright install chromium
npm run test:ui
```

The browser test starts a temporary database and production server on port 4100. It exercises the inventory, add, lend, and return views. Browser and MongoDB downloads require network access on first use. The test requires a host that permits launching Chromium.

## AI development experience

Codex assisted with the implementation, tests and documentation. Code0 (CodeZero AI IDE, version 2.3.7) was installed in VS Code during development. Its workspace sidebar and chat were opened, and sign-in was attempted. The extension continued to show the sign-in prompt and its webview reported a service-worker error. No Code0-generated recommendations were verified, so the following activities are recorded as **pending Code0 review**.

| Activity | Intended Code0 use | Independent verification and outcome |
| --- | --- | --- |
| Architecture walkthrough | Trace the React request through Express to MongoDB. | Followed the API client, routes, service and model manually. The build passed. |
| Loan concurrency | Examine the availability update and return flow. | Integration tests confirmed one of two competing requests succeeds and a loan cannot be returned twice. |
| Form behavior | Inspect the add and lend components and their validation. | Exercised adding and lending in the running browser and observed updated availability. |
| Return workflow | Investigate the activity view and return response. | Returned a sample loan in the browser and confirmed the Returned status. |

These checks were completed independently of Code0. Once its chat is connected, use it for the listed reviews and record the actual suggestions and outcomes.

## Known limitations

- The ledger is shared without user accounts or role management. It is intended for a trusted local workspace.
- Loan history is embedded in each item document. A larger deployment should separate and paginate history before documents approach MongoDB's size limit.
- The interface updates after local actions. Changes from another browser appear after a reload.
- Dates are treated as UTC calendar dates by the API. The demo database is temporary.
