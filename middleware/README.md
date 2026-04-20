# Middleware — purchase-orders-middleware

Python Flask application acting as a **JSON↔XML translation proxy** between the React frontend and the Express backend. Clients send and receive **JSON**; the backend speaks **XML**.

- **Port:** `3002`
- **Upstream backend:** `BACKEND_URL` env var (default: `http://localhost:3001`)
- **Content-Type (inbound/outbound):** `application/json`
- **Content-Type (to backend):** `application/xml`

---

## Project Structure

```
middleware/
├── app.py           # Entry point — Instana init must be first import
├── requirements.txt
├── Dockerfile
└── README.md
```

---

## Running the Middleware

```bash
pip install -r requirements.txt
python app.py
```

**Environment variables:**

| Variable | Default | Description |
|---|---|---|
| `BACKEND_URL` | `http://localhost:3001` | URL of the backend API |
| `INSTANA_SERVICE_NAME` | — | Set to `purchase-orders-middleware` for Instana |

---

## Request Flow

```
Client (JSON)
    │
    ▼
[Middleware]
    1. Receive JSON request
    2. Convert JSON body → XML (with resource-specific root tag)
    3. Forward to backend with Content-Type: application/xml
    4. Receive XML response from backend
    5. Unwrap <response> envelope and convert to JSON
    6. Return JSON to client
    │
    ▼
Backend (XML)
```

---

## Endpoints

### `GET /health`

Proxy health check. Calls the backend `/health` endpoint and returns a JSON status.

**Response `200`:**
```json
{
  "status": "ok",
  "service": "purchase-orders-middleware",
  "backend": "ok"
}
```

**Response `503`** (backend unreachable):
```json
{
  "status": "error",
  "message": "Backend health check failed: ..."
}
```

---

### `GET|POST|PUT|DELETE /api/<path>`

Generic proxy for all API requests. Translates JSON↔XML transparently.

This single route handles all CRUD operations for both resources:

| Method | Path | Proxied To |
|---|---|---|
| `GET` | `/api/suppliers` | `GET /api/suppliers` |
| `GET` | `/api/suppliers/:id` | `GET /api/suppliers/:id` |
| `POST` | `/api/suppliers` | `POST /api/suppliers` |
| `PUT` | `/api/suppliers/:id` | `PUT /api/suppliers/:id` |
| `DELETE` | `/api/suppliers/:id` | `DELETE /api/suppliers/:id` |
| `GET` | `/api/purchase-orders` | `GET /api/purchase-orders` |
| `GET` | `/api/purchase-orders/:id` | `GET /api/purchase-orders/:id` |
| `POST` | `/api/purchase-orders` | `POST /api/purchase-orders` |
| `PUT` | `/api/purchase-orders/:id` | `PUT /api/purchase-orders/:id` |
| `DELETE` | `/api/purchase-orders/:id` | `DELETE /api/purchase-orders/:id` |

**Request body (POST/PUT):** JSON matching the resource shape. See the [Backend API reference](../server/README.md) for field definitions.

```json
// POST /api/suppliers
{
  "name": "Acme Corp",
  "contactEmail": "contact@acme.com",
  "address": "123 Main St"
}

// POST /api/purchase-orders
{
  "supplierId": "uuid",
  "totalAmount": 1500.00,
  "orderDate": "2024-01-15",
  "status": "PENDING",
  "notes": "Urgent delivery"
}
```

**Successful response:** JSON equivalent of the backend XML response, with the `<response>` envelope removed.

```json
// GET /api/suppliers — 200
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "Acme Corp",
        "contactEmail": "contact@acme.com",
        "address": "123 Main St",
        "createdAt": "2024-01-15T10:00:00.000Z",
        "updatedAt": "2024-01-15T10:00:00.000Z",
        "purchaseOrders": { "items": [] }
      }
    ]
  }
}

// DELETE /api/suppliers/:id — 200
{
  "message": "Supplier deleted successfully"
}
```

**Error responses** pass the backend status code through unchanged. Network or parse failures return:

```json
// Backend unreachable or timeout
{
  "error": "Middleware proxy error",
  "message": "..."
}

// Backend returned invalid XML
{
  "error": "Failed to parse backend response",
  "message": "..."
}
```

---

## XML Root Tag Mapping

When converting a JSON request body to XML, the middleware wraps the payload in a resource-specific root tag:

| Path prefix | XML root tag |
|---|---|
| `/api/suppliers` | `<supplier>` |
| `/api/purchase-orders` | `<purchaseorder>` |

GET and DELETE requests have no body, so no conversion is performed.

---

## Header Handling

| Header | Behavior |
|---|---|
| `host` | Stripped (not forwarded) |
| `content-type` | Replaced with `application/xml` for backend requests |
| `content-length` | Stripped (recalculated by requests library) |
| `transfer-encoding` | Stripped |
| All others | Forwarded as-is (preserves Instana trace propagation headers) |

---

## Timeouts

| Operation | Timeout |
|---|---|
| Proxy requests | 30 seconds |
| Health check | 5 seconds |

---

## Instana Integration

`import instana` is the **very first line** in `app.py`. This monkey-patches Flask and the `requests` library for automatic span tracing before any other module is loaded. Service name is set via the `INSTANA_SERVICE_NAME` environment variable.
