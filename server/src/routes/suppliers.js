// Supplier Routes - Express route definitions for Instana tracing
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

// Routes for Supplier endpoints
router.get('/', require('../controllers/suppliersController').getAllSuppliers)
router.post('/', require('../controllers/suppliersController').createSupplier)
router.put('/:id', require('../controllers/suppliersController').updateSupplier)
router.delete('/:id', require('../controllers/suppliersController').deleteSupplier)

module.exports = router
