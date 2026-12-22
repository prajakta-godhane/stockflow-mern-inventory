# StockFlow

StockFlow is a MERN inventory and reorder workspace for small businesses. It helps shopkeepers maintain a product catalog, record stock movements and spot items that need replenishment.

## Features

- Inventory overview with product count, value in INR and low-stock count
- Product creation, editing, search, filtering and archiving
- Stock receipts and withdrawals with timestamped movement history
- Reorder alerts when quantity is at or below the configured threshold
- CSV export of the filtered inventory

## Technology and architecture

React and Vite render the client. Node.js runs the Express API. Mongoose maps products and their movement history to MongoDB.

```text
React UI → /api HTTP requests → Express on Node.js → Mongoose → MongoDB
         ← JSON responses      ←                  ←          ←
```

The client lives in `client/src`. Routes, input validation, models and persistence logic live in `server/src`. HTTP and MongoDB integration tests live in `server/test`.

Prices are displayed in Indian rupees. Values are stored as integer paise in the legacy `unitCostCents` field. Existing numeric values are interpreted as INR without currency conversion. Stock changes and their history entries are updated together in one MongoDB document.

## Installation and execution

Requirements are Node.js 20.19+ or 22.12+, npm and MongoDB. Docker Desktop can provide MongoDB locally.

```bash
npm ci
docker compose up -d
cp server/.env.example server/.env
npm run seed
npm run dev
```

Open http://127.0.0.1:5173. The API runs at http://127.0.0.1:5000. If using an existing MongoDB instance, skip Docker and set `MONGODB_URI` in `server/.env`. Seeding inserts sample SKUs without changing existing ones. If changing the API port, also update the Vite proxy in `client/vite.config.js`.

## Short demonstration

[Watch the captioned video demo](docs/stockflow-demo.mp4)

![Illustrated StockFlow workflow](docs/demo.svg)

Follow the [five-step walkthrough](docs/demo.md) to see product creation, a stock withdrawal and the resulting reorder alert. It uses sample data and works locally without a hosted deployment.

## Testing

```bash
npm test
npm run build
```

HTTP workflow tests use an isolated repository fixture. To include the MongoDB integration test, set `MONGODB_TEST_URI` to a running test MongoDB instance when running `npm test`. The test creates and removes a uniquely named test database. The integration test was also run against a temporary MongoDB instance during development. See [verification notes](docs/verification.md).

## Known limitations

This is a local, single-workspace assessment application. Movement history is embedded in each product and the history screen returns the latest 500 entries. Archived SKUs remain reserved. A high-volume deployment would need a different history storage strategy and pagination.

## CodeZero experience

CodeZero was used for four activities covering architecture, stock withdrawals, INR formatting and workflow tests. Its responses reported limited source access. The suggestions were checked against the implementation and tests. [CodeZero activity notes](docs/codezero-activities.md) distinguish observed usage from follow-up activities still to complete.
