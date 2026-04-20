const PurchaseOrderService = require('../models/PurchaseOrder')
const { sendXml } = require('../utils/xmlResponse')

exports.getAllPurchaseOrders = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const orders = await service.findAll()
    sendXml(res, 200, { data: orders })
  } catch (error) {
    console.error('Error fetching purchase orders:', error.message)
    sendXml(res, 500, { error: 'Failed to fetch purchase orders', message: error.message })
  }
}

exports.getPurchaseOrderById = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const order = await service.findById(req.params.id)
    sendXml(res, 200, { data: order })
  } catch (error) {
    console.error('Error fetching purchase order:', error.message)
    sendXml(res, 404, { error: 'Purchase Order not found' })
  }
}

exports.createPurchaseOrder = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const body = req.body.purchaseorder || {}
    const supplierId = body.supplierid
    const orderDate = body.orderdate
    const totalAmount = body.totalamount
    const status = body.status
    const notes = body.notes

    const parsedAmount = parseFloat(String(totalAmount))
    if (!supplierId || isNaN(parsedAmount) || !isFinite(parsedAmount) || parsedAmount < 0 || parsedAmount >= 10000000000) {
      return sendXml(res, 400, { error: 'Missing required fields: supplierId and valid totalAmount (0 to 9,999,999,999.99)' })
    }

    const order = await service.create({
      supplierId,
      orderDate: orderDate ? new Date(orderDate) : new Date(),
      totalAmount: parsedAmount,
      status: status || 'PENDING',
      notes: notes?.trim()
    }, { supplierId })
    sendXml(res, 201, { data: order })
  } catch (error) {
    console.error('Error creating purchase order:', error.message)
    sendXml(res, 500, { error: 'Failed to create purchase order', message: error.message })
  }
}

exports.updatePurchaseOrder = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    const body = req.body.purchaseorder || {}
    const supplierId = body.supplierid
    const orderDate = body.orderdate
    const totalAmount = body.totalamount
    const status = body.status
    const notes = body.notes

    const updated = await service.update(req.params.id, {
      supplierId: supplierId?.trim(),
      orderDate: orderDate ? new Date(orderDate) : undefined,
      totalAmount: (() => {
        if (totalAmount === undefined || totalAmount === null || totalAmount === '') return undefined
        const v = parseFloat(String(totalAmount))
        return isFinite(v) && v >= 0 && v < 10000000000 ? v : undefined
      })(),
      status: status?.toUpperCase() || undefined,
      notes: notes?.trim()
    })
    sendXml(res, 200, { data: updated })
  } catch (error) {
    console.error('Error updating purchase order:', error.message)
    sendXml(res, 404, { error: 'Purchase Order not found' })
  }
}

exports.deletePurchaseOrder = async (req, res) => {
  try {
    const service = new PurchaseOrderService()
    await service.delete(req.params.id)
    sendXml(res, 200, { message: 'Purchase order deleted successfully' })
  } catch (error) {
    console.error('Error deleting purchase order:', error.message)
    sendXml(res, 404, { error: 'Purchase Order not found or cannot be deleted' })
  }
}

module.exports = exports
