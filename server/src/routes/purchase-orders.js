// Purchase Order Routes - Express route definitions for Instana tracing
const express = require('express')
const router = express.Router()

// Inject custom headers for cross-service tracing (Instana)
router.use((req, res, next) => {
  req.instanaHeaders = {
    'x-trace-context': Math.random().toString(36).substring(2),
    'x-request-id': Date.now().toString()
  }
  next()
})

// Routes for Purchase Order endpoints
router.get('/', require('../controllers/purchaseOrdersController').getAllPurchaseOrders)
router.post('/', require('../controllers/purchaseOrdersController').createPurchaseOrder)
router.put('/:id', require('../controllers/purchaseOrdersController').updatePurchaseOrder)
router.delete('/:id', require('../controllers/purchaseOrdersController').deletePurchaseOrder)

module.exports = router
