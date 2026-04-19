// Purchase Orders Controller - Handles HTTP request/response for Purchase Order endpoints
const PurchaseOrderService = require('../models/PurchaseOrder')

/**
 * GET /api/purchase-orders - Fetch all purchase orders with supplier details
 */
exports.getAllPurchaseOrders = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const orders = await service.findAll()
    res.json({ data: orders })
  } catch (error) {
    console.error('Error fetching purchase orders:', error.message)
    res.status(500).json({ error: 'Failed to fetch purchase orders', message: error.message })
  }
}

/**
 * GET /api/purchase-orders/:id - Fetch single PO by ID with supplier details
 */
exports.getPurchaseOrderById = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const order = await service.findById(req.params.id)
    res.json({ data: order })
  } catch (error) {
    console.error('Error fetching purchase order:', error.message)
    res.status(404).json({ error: 'Purchase Order not found' })
  }
}

/**
 * POST /api/purchase-orders - Create new Purchase Order
 */
exports.createPurchaseOrder = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const { supplierId, orderDate, totalAmount, status, notes } = req.body

    if (!supplierId || !totalAmount || Number.isNaN(totalAmount)) {
      return res.status(400).json({ error: 'Missing required fields: supplierId and valid totalAmount' })
    }

    const order = await service.create({
      supplierId,
      orderDate: new Date(orderDate) || new Date(),
      totalAmount: parseFloat(totalAmount),
      status: status || 'PENDING',
      notes: notes?.trim()
    }, { supplierId })
    res.status(201).json({ data: order })
  } catch (error) {
    console.error('Error creating purchase order:', error.message)
    res.status(500).json({ error: 'Failed to create purchase order', message: error.message })
  }
}

/**
 * PUT /api/purchase-orders/:id - Update Purchase Order
 */
exports.updatePurchaseOrder = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const { supplierId, orderDate, totalAmount, status, notes } = req.body

    const updated = await service.update(req.params.id, {
      supplierId: supplierId?.trim(),
      orderDate: orderDate ? new Date(orderDate) : undefined,
      totalAmount: totalAmount ? parseFloat(totalAmount) : undefined,
      status: status?.toUpperCase() || undefined,
      notes: notes?.trim()
    })
    res.json({ data: updated })
  } catch (error) {
    console.error('Error updating purchase order:', error.message)
    res.status(404).json({ error: 'Purchase Order not found' })
  }
}

/**
 * DELETE /api/purchase-orders/:id - Delete Purchase Order
 */
exports.deletePurchaseOrder = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    await service.delete(req.params.id)
    res.json({ message: 'Purchase order deleted successfully' })
  } catch (error) {
    console.error('Error deleting purchase order:', error.message)
    res.status(404).json({ error: 'Purchase Order not found or cannot be deleted' })
  }
}

module.exports = exports
