// Suppliers Controller - Handles HTTP request/response for Supplier endpoints
const SupplierService = require('../models/Supplier')

/**
 * GET /api/suppliers - Fetch all suppliers
 */
exports.getAllSuppliers = async (req, res) => {
  try {
    const service = new SupplierService()
    const suppliers = await service.findAll()
    res.json({ data: suppliers })
  } catch (error) {
    console.error('Error fetching suppliers:', error.message)
    res.status(500).json({ error: 'Failed to fetch suppliers', message: error.message })
  }
}

/**
 * GET /api/suppliers/:id - Fetch single supplier by ID
 */
exports.getSupplierById = async (req, res) => {
  try {
    const service = new SupplierService()
    const supplier = await service.findById(req.params.id)
    res.json({ data: supplier })
  } catch (error) {
    console.error('Error fetching supplier:', error.message)
    res.status(404).json({ error: 'Supplier not found' })
  }
}

/**
 * POST /api/suppliers - Create new supplier
 */
exports.createSupplier = async (req, res) => {
  try {
    const service = new SupplierService()
    const { name, contactEmail, address } = req.body

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' })
    }

    const supplier = await service.create({
      name: name.trim(),
      contactEmail: contactEmail?.trim(),
      address: address?.trim()
    })
    res.status(201).json({ data: supplier })
  } catch (error) {
    console.error('Error creating supplier:', error.message)
    res.status(500).json({ error: 'Failed to create supplier', message: error.message })
  }
}

/**
 * PUT /api/suppliers/:id - Update supplier by ID
 */
exports.updateSupplier = async (req, res) => {
  try {
    const service = new SupplierService()
    const { name, contactEmail, address } = req.body

    const updated = await service.update(req.params.id, {
      name: name?.trim(),
      contactEmail: contactEmail?.trim(),
      address: address?.trim()
    })
    res.json({ data: updated })
  } catch (error) {
    console.error('Error updating supplier:', error.message)
    res.status(404).json({ error: 'Supplier not found' })
  }
}

/**
 * DELETE /api/suppliers/:id - Delete supplier by ID
 */
exports.deleteSupplier = async (req, res) => {
  try {
    const service = new SupplierService()
    await service.delete(req.params.id)
    res.json({ message: 'Supplier deleted successfully' })
  } catch (error) {
    console.error('Error deleting supplier:', error.message)
    res.status(404).json({ error: 'Supplier not found or cannot be deleted' })
  }
}

module.exports = exports
