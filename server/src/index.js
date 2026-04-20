require('@instana/collector')({
  serviceName: 'purchase-orders-api',
  // agentHost: process.env.INSTANA_AGENT_HOST || '127.0.0.1',
  // agentPort: process.env.INSTANA_AGENT_PORT ? parseInt(process.env.INSTANA_AGENT_PORT) : 443,
});

const express = require('express')
const cors = require('cors')
const xml2js = require('xml2js')
const { sendXml } = require('./utils/xmlResponse')

const app = express()
const PORT = process.env.PORT || 3001

// XML body parser — buffers body via express.raw then parses with xml2js
// normalizeTags: true ensures all tag names are lowercased, matching the
// lowercase XML that the middleware sends (avoids camelCase normalisation bugs)
function xmlBodyParser(req, res, next) {
  const contentType = req.headers['content-type'] || ''
  if (!contentType.includes('xml')) return next()
  // req.body is a Buffer when express.raw has already run
  const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : null
  if (!raw) return next()
  xml2js.parseString(raw, { explicitArray: false, trim: true, normalizeTags: true }, (err, result) => {
    if (err) {
      return res.status(400).set('Content-Type', 'application/xml').send('<response><error>Invalid XML body</error></response>')
    }
    req.body = result || {}
    next()
  })
}

// Middleware
app.use(cors())
app.use(express.raw({ type: ['application/xml', 'text/xml', '*/xml'], limit: '10mb' }))
app.use(xmlBodyParser)
app.use(express.urlencoded({ extended: true }))

// Health check endpoint (traced by Instana)
app.get('/health', (req, res) => {
  sendXml(res, 200, { status: 'ok', service: 'purchase-orders-api' })
})

// Import routes - these will be auto-wrapped by Instana
const supplierRoutes = require('./routes/suppliers')
const purchaseOrderRoutes = require('./routes/purchase-orders')

app.use('/api/suppliers', supplierRoutes)
app.use('/api/purchase-orders', purchaseOrderRoutes)

// 404 handler
app.use((req, res) => {
  sendXml(res, 404, { error: 'Not found' })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  sendXml(res, 500, { error: 'Internal server error', message: err.message })
})

app.listen(PORT, () => {
  console.log(`Instana Demo Server running on port ${PORT}`)
  console.log('🔍 Instana Collector is active - tracing enabled')
})
