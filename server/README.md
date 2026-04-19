# Server (Backend API)

Node.js + Express backend with Prisma ORM and Instana Collector integration.

## Structure
```
server/
├── src/
│   ├── index.js           # Entry point - Instana init here first
│   ├── routes/            # Route definitions
│   └── controllers/       # HTTP handlers
├── prisma/
│   └── schema.prisma      # Database schema
```

## Usage
```bash
# Install dependencies
npm install

# Initialize database (first time only)
npx prisma migrate dev --name init

# Start development server
npm run dev
```
