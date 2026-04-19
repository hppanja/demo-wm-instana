# Instana Observability Demo Application

A full-stack demonstration of **IBM Instana** observability integration with a modern web application.

## 🏗 Architecture Overview

```
┌─────────────────┐       ┌──────────────────┐       ┌─────────────────┐
│  React Frontend │─────▶│   Express API    │─────▶│  PostgreSQL DB  │
│  (Port 3000)    │◀───▶│  + Prisma ORM    │◀───▶│  Port 5432      │
└─────────────────┘       └──────────────────┘       └─────────────────┘
         ▲                                                            │
         │                                                            ▼
         └──────▶ Instana Collector (Auto-tracing all spans) ◀──────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose installed
- Node.js 18+ (for local development)

### Option 1: Using Docker (Recommended for Demo)

```bash
# Build and run everything with a single command
docker compose up -d --build

# Access the application:
#   Frontend: http://localhost:3000
#   Backend API: http://localhost:3001/api/health
#   Database: localhost:5432 (PostgreSQL)
```

### Option 2: Local Development

#### Setup Backend
```bash
cd server
npm install
npx prisma migrate dev --name init
npm run dev
```

#### Setup Frontend
```bash
cd ../client
npm install
# Start frontend with proxy to backend (port 3001)
npm run dev
```

---

## 📋 Features Demonstrating Instana Tracing

| Feature | Description | What Instana Captures |
|---------|-------------|----------------------|
| **Supplier CRUD** | Create, read, update, delete suppliers | Full stack trace from UI click → API route → Prisma query → PostgreSQL |
| **Purchase Order CRUD** | Manage purchase orders with status transitions | Same tracing path + database row changes |
| **Cross-service calls** | Frontend ↔ Backend communication | HTTP header propagation for end-to-end traces |
| **Database queries** | All Prisma operations | SQL-level detail (via Prisma's instrumentation) |

---

## 🗄 Database Schema

### Tables

**Suppliers**
- `id` (UUID, PK)
- `name`, `contactEmail`, `address`
- `createdAt`, `updatedAt`

**PurchaseOrders**
- `id` (UUID, PK)
- `supplierId` (FK → Suppliers.id)
- `orderDate`, `totalAmount`, `status`
- `notes`, `createdAt`, `updatedAt`

---

## 🔍 Instana Integration Details

### Backend: Collector Initialization

```javascript
// server/src/index.js — FIRST line of code!
require('@instana/collector')

const express = require('express')
// ... rest of app
```

**Why this order matters:** The collector wraps Express middleware and database drivers automatically. If you load `express` first, the wrapping doesn't happen.

### Frontend: Website Monitoring

The Instana EUM snippet is injected in `client/index.html`:

```html
<script>window._iW = { v: '5' };</script>
<!-- ... Instana site monitoring code ... -->
```

This captures browser interactions (button clicks, form submissions) as end-to-end transactions.

---

## 📁 Project Structure

```
demo-wm-instana/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Navbar, forms, tables
│   │   ├── pages/         # SupplierPage, PurchaseOrderPage
│   │   └── services/      # API client with trace headers
│   └── index.html         # Instana EUM snippet here
│
├── server/                # Node.js Backend
│   ├── src/
│   │   ├── index.js      ← Instana init (first require)
│   │   ├── controllers/  ← HTTP handlers
│   │   ├── models/       ← Service layer
│   │   └── routes/       ← Express route definitions
│   └── prisma/schema.prisma
│
├── docker-compose.yml     # Docker orchestration
└── README.md              # This file
```

---

## 🧪 Testing Instana Traces

1. Open browser DevTools → Network tab
2. Click "Add Supplier" and submit a form
3. In Instana UI (or `appinstana.com`), you should see:
   - Frontend transaction starting
   - HTTP call to backend API
   - Database query execution
   - Response propagation back

---

## 🛠 Environment Variables

Copy `.env.example` to `.env`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/demo_store?schema=public"
INSTANA_ENABLED=true
```

---

## 📝 License

Demo application for IBM Instana observability demonstration.
