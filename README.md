# Instana Observability Demo Application

A full-stack demonstration of **IBM Instana** observability integration across a multi-tier web application — including browser, frontend proxy, backend API, and database layers.

## Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐     ┌──────────────┐
│  React Frontend │────▶│    Middleware     │────▶│  Express + ORM  │────▶│  PostgreSQL  │
│  Port 3000      │◀────│  (Flask Proxy)   │◀────│  Port 3001      │◀────│  Port 5432   │
│                 │     │  Port 3002       │     │                 │     │              │
└─────────────────┘     └──────────────────┘     └─────────────────┘     └──────────────┘
        │                       │                        │                       │
        └───────────────────────┴────────────────────────┴───────────────────────┘
                                     Instana (auto-traces all spans)
```

**Data format flow:** The frontend sends **JSON**, the middleware translates it to **XML** before forwarding to the backend, then translates the XML response back to **JSON** for the client.

---

## Services

| Service    | Port | Technology              | Description                          |
|------------|------|-------------------------|--------------------------------------|
| Frontend   | 3000 | React + Vite            | SPA with Instana EUM browser tracing |
| Middleware | 3002 | Python Flask            | JSON↔XML translation proxy           |
| Backend    | 3001 | Node.js + Express       | REST API with Prisma ORM             |
| Database   | 5432 | PostgreSQL 16           | Persistent data store                |

---

## Quick Start

### Option 1: Docker (Recommended)

```bash
docker compose up -d --build

# Services available at:
#   Frontend:   http://localhost:3000
#   Middleware: http://localhost:3002/health
#   Backend:    http://localhost:3001/health
```

### Option 2: Local Development

See [LOCAL_SETUP.md](./LOCAL_SETUP.md) for step-by-step instructions.

---

## Features Demonstrating Instana Tracing

| Feature | What Instana Captures |
|---|---|
| Supplier CRUD | Browser click → Middleware proxy → API route → Prisma query → PostgreSQL |
| Purchase Order CRUD | Full stack trace including status transitions and decimal amount handling |
| Cross-service calls | HTTP header propagation across all 3 tiers for end-to-end traces |
| Database queries | SQL-level detail via Prisma instrumentation |

---

## Database Schema

**Suppliers**

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key, auto-generated |
| `name` | String | Required |
| `contactEmail` | String | Optional |
| `address` | String | Optional |
| `createdAt` | DateTime | Auto-set |
| `updatedAt` | DateTime | Auto-updated |

**PurchaseOrders**

| Column | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key, auto-generated |
| `supplierId` | UUID | FK → Suppliers.id (cascade delete) |
| `orderDate` | DateTime | Defaults to now |
| `totalAmount` | Decimal(12,2) | Required, 0–9,999,999,999.99 |
| `status` | String | `PENDING` \| `APPROVED` \| `DELIVERED` \| `CANCELLED` |
| `notes` | String | Optional |
| `createdAt` | DateTime | Auto-set |
| `updatedAt` | DateTime | Auto-updated |

---

## Instana Integration Details

### Collector Initialization Order (Critical)

Both `server/src/index.js` and `middleware/app.py` initialize Instana as the **very first line** — before importing any other module. This ensures the collector can wrap Express, Flask, and database drivers automatically.

```javascript
// server/src/index.js
require('@instana/collector')  // MUST be first
const express = require('express')
```

```python
# middleware/app.py
import instana  # MUST be first
from flask import Flask
```

### Custom Trace Headers

Both the middleware and backend inject these headers on every request for manual trace correlation:
- `x-trace-context` — random string unique per request
- `x-request-id` — timestamp-based request identifier

### Frontend: Browser Monitoring (EUM)

The Instana EUM snippet in `client/index.html` captures browser interactions as end-to-end transactions, connecting frontend user actions to backend spans.

---

## Project Structure

```
demo-wm-instana/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Navbar, forms, modals, tables
│   │   ├── pages/         # SupplierPage, PurchaseOrderPage
│   │   └── services/api.js  # Axios client with trace headers
│   └── index.html          # Instana EUM snippet
│
├── server/                # Node.js Backend API
│   ├── src/
│   │   ├── index.js       # Entry point (Instana init first)
│   │   ├── routes/        # Express route definitions
│   │   ├── controllers/   # HTTP request handlers
│   │   ├── models/        # Prisma service layer
│   │   └── utils/         # XML response utilities
│   ├── prisma/schema.prisma
│   └── README.md          # Backend API reference
│
├── middleware/            # Python Flask JSON↔XML Proxy
│   ├── app.py             # Entry point (Instana init first)
│   ├── requirements.txt
│   └── README.md          # Middleware API reference
│
├── docker-compose.yml     # Docker orchestration
├── LOCAL_SETUP.md         # Local development guide
└── README.md              # This file
```

---

## Environment Variables

**Backend (`server/.env`):**
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/demo_store?schema=public"
INSTANA_SERVICE_NAME=purchase-orders-api
```

**Middleware (`middleware/.env`):**
```
BACKEND_URL=http://localhost:3001
INSTANA_SERVICE_NAME=purchase-orders-middleware
```

---

## License

Demo application for IBM Instana observability demonstration.
