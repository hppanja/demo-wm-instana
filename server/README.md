# Backend API — purchase-orders-api

Node.js + Express REST API with Prisma ORM. Communicates exclusively in **XML** (both request and response bodies).

- **Port:** `3001`
- **Base path:** `/api`
- **Content-Type:** `application/xml`
- **Auth:** None required

---

## Project Structure

```
server/
├── src/
│   ├── index.js           # Entry point — Instana init must be first require
│   ├── routes/
│   │   ├── suppliers.js       # /api/suppliers routes
│   │   └── purchase-orders.js # /api/purchase-orders routes
│   ├── controllers/
│   │   ├── suppliersController.js
│   │   └── purchaseOrdersController.js
│   ├── models/
│   │   ├── Supplier.js        # Prisma service layer for suppliers
│   │   └── PurchaseOrder.js   # Prisma service layer for purchase orders
│   └── utils/
│       └── xmlResponse.js     # JS object → XML serializer
├── prisma/
│   └── schema.prisma
└── package.json
```

---

## Running the Server

```bash
npm install
npx prisma migrate dev --name init   # first time only
npm run dev
```

---

## Health Check

### `GET /health`

Returns service status.

**Response `200`:**
```xml
<response>
  <status>ok</status>
  <service>purchase-orders-api</service>
</response>
```

---

## Suppliers API

All endpoints are prefixed with `/api/suppliers`.

### `GET /api/suppliers`

Returns all suppliers, each including their associated purchase orders. Ordered by `createdAt` descending.

**Response `200`:**
```xml
<response>
  <data>
    <items>
      <item>
        <id>uuid</id>
        <name>Acme Corp</name>
        <contactEmail>contact@acme.com</contactEmail>
        <address>123 Main St</address>
        <createdAt>2024-01-15T10:00:00.000Z</createdAt>
        <updatedAt>2024-01-15T10:00:00.000Z</updatedAt>
        <purchaseOrders>
          <items>
            <item><!-- PurchaseOrder object --></item>
          </items>
        </purchaseOrders>
      </item>
    </items>
  </data>
</response>
```

---

### `GET /api/suppliers/:id`

Returns a single supplier by UUID, including their purchase orders.

**Path parameter:** `id` — UUID string

**Response `200`:** Single `<item>` object (same shape as above, unwrapped from list).

**Response `404`:**
```xml
<response><error>Supplier not found</error></response>
```

---

### `POST /api/suppliers`

Creates a new supplier.

**Request body:**
```xml
<supplier>
  <name>Acme Corp</name>             <!-- required -->
  <contactEmail>contact@acme.com</contactEmail>  <!-- optional -->
  <address>123 Main St</address>     <!-- optional -->
</supplier>
```

**Validation:**
- `name` is required and must be non-empty after trimming.
- `contactEmail` and `address` are trimmed if provided.

**Response `201`:** The created supplier object.

**Response `400`:**
```xml
<response><error>Supplier name is required</error></response>
```

---

### `PUT /api/suppliers/:id`

Updates an existing supplier. All fields are optional — only provided fields are updated.

**Path parameter:** `id` — UUID string

**Request body:**
```xml
<supplier>
  <name>Updated Name</name>
  <contactEmail>new@email.com</contactEmail>
  <address>456 New St</address>
</supplier>
```

**Response `200`:** The updated supplier object.

**Response `404`:**
```xml
<response><error>Supplier not found</error></response>
```

---

### `DELETE /api/suppliers/:id`

Deletes a supplier and all their associated purchase orders (cascade).

**Path parameter:** `id` — UUID string

**Response `200`:**
```xml
<response>
  <message>Supplier deleted successfully</message>
</response>
```

**Response `404`:**
```xml
<response><error>Supplier not found</error></response>
```

---

## Purchase Orders API

All endpoints are prefixed with `/api/purchase-orders`.

### `GET /api/purchase-orders`

Returns all purchase orders including supplier details. Ordered by `orderDate` descending.

**Response `200`:**
```xml
<response>
  <data>
    <items>
      <item>
        <id>uuid</id>
        <supplierId>uuid</supplierId>
        <orderDate>2024-01-15</orderDate>
        <totalAmount>1500.00</totalAmount>
        <status>PENDING</status>
        <notes>Urgent delivery</notes>
        <createdAt>2024-01-15T10:00:00.000Z</createdAt>
        <updatedAt>2024-01-15T10:00:00.000Z</updatedAt>
        <supplier>
          <id>uuid</id>
          <name>Acme Corp</name>
          <contactEmail>contact@acme.com</contactEmail>
          <address>123 Main St</address>
          <createdAt>2024-01-10T00:00:00.000Z</createdAt>
          <updatedAt>2024-01-10T00:00:00.000Z</updatedAt>
        </supplier>
      </item>
    </items>
  </data>
</response>
```

---

### `GET /api/purchase-orders/:id`

Returns a single purchase order by UUID, including supplier details.

**Path parameter:** `id` — UUID string

**Response `200`:** Single purchase order object (same shape as above, unwrapped from list).

**Response `404`:**
```xml
<response><error>Purchase order not found</error></response>
```

---

### `POST /api/purchase-orders`

Creates a new purchase order.

**Request body:**
```xml
<purchaseorder>
  <supplierId>uuid</supplierId>     <!-- required -->
  <totalAmount>1500.00</totalAmount> <!-- required, 0–9,999,999,999.99 -->
  <orderDate>2024-01-15</orderDate> <!-- optional, defaults to now -->
  <status>PENDING</status>           <!-- optional, defaults to PENDING -->
  <notes>Urgent delivery</notes>    <!-- optional -->
</purchaseorder>
```

**Validation:**
- `supplierId` — required UUID.
- `totalAmount` — required, must be a finite non-negative number (max `9999999999.99`). NaN, infinite, or negative values return `400`.
- `orderDate` — parsed as ISO8601; defaults to current timestamp if omitted.
- `status` — one of `PENDING`, `APPROVED`, `DELIVERED`, `CANCELLED`; defaults to `PENDING`.
- `notes` — trimmed if provided.

**Response `201`:** The created purchase order object.

**Response `400`:**
```xml
<response><error>supplierId is required</error></response>
```
```xml
<response><error>totalAmount must be a valid non-negative number</error></response>
```

---

### `PUT /api/purchase-orders/:id`

Updates an existing purchase order. All fields are optional.

**Path parameter:** `id` — UUID string

**Request body:** Same shape as `POST`, all fields optional.

**Validation (when provided):**
- `totalAmount` must be a finite non-negative number ≤ `9999999999.99`.
- `status` is uppercased before saving.

**Response `200`:** The updated purchase order object.

**Response `404`:**
```xml
<response><error>Purchase order not found</error></response>
```

---

### `DELETE /api/purchase-orders/:id`

Deletes a purchase order.

**Path parameter:** `id` — UUID string

**Response `200`:**
```xml
<response>
  <message>Purchase order deleted successfully</message>
</response>
```

**Response `404`:**
```xml
<response><error>Purchase order not found</error></response>
```

---

## XML Serialization Notes

The `xmlResponse` utility converts JavaScript objects to XML with these rules:

- **Arrays** → wrapped in `<items><item>...</item></items>`
- **Dates** → ISO8601 strings (e.g., `2024-01-15T10:00:00.000Z`), except `orderDate` which is formatted as `YYYY-MM-DD`
- **Prisma Decimal** → string representation
- **Null/undefined** → empty XML element
- **Root element** → always `<response>`

---

## Request Headers (auto-injected per request)

| Header | Value | Purpose |
|---|---|---|
| `x-trace-context` | Random string | Manual Instana trace correlation |
| `x-request-id` | Timestamp-based ID | Request identification |
