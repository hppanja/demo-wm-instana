require('@instana/collector')({
  serviceName: 'purchase-orders-api',
  // agentHost: process.env.INSTANA_AGENT_HOST || '127.0.0.1',
  // agentPort: process.env.INSTANA_AGENT_PORT ? parseInt(process.env.INSTANA_AGENT_PORT) : 443,
});

const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check endpoint (traced by Instana)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'purchase-orders-api' })
})

// Import routes - these will be auto-wrapped by Instana
const supplierRoutes = require('./routes/suppliers')
const purchaseOrderRoutes = require('./routes/purchase-orders')

app.use('/api/suppliers', supplierRoutes)
app.use('/api/purchase-orders', purchaseOrderRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Internal server error', message: err.message })
})

app.listen(PORT, () => {
  console.log(`Instana Demo Server running on port ${PORT}`)
  console.log('🔍 Instana Collector is active - tracing enabled')
})
