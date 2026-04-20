const SupplierService = require('../models/Supplier')
const { sendXml } = require('../utils/xmlResponse')

exports.getAllSuppliers = async (req, res) => {
  try {
    const service = new SupplierService()
    const suppliers = await service.findAll()
    sendXml(res, 200, { data: suppliers })
  } catch (error) {
    console.error('Error fetching suppliers:', error.message)
    sendXml(res, 500, { error: 'Failed to fetch suppliers', message: error.message })
  }
}

exports.getSupplierById = async (req, res) => {
  try {
    const service = new SupplierService()
    const supplier = await service.findById(req.params.id)
    sendXml(res, 200, { data: supplier })
  } catch (error) {
    console.error('Error fetching supplier:', error.message)
    sendXml(res, 404, { error: 'Supplier not found' })
  }
}

exports.createSupplier = async (req, res) => {
  try {
    const service = new SupplierService()
    const body = req.body.supplier || {}
    const name = body.name
    const contactEmail = body.contactemail
    const address = body.address

    if (!name || !name.trim()) {
      return sendXml(res, 400, { error: 'Name is required' })
    }

    const supplier = await service.create({
      name: name.trim(),
      contactEmail: contactEmail?.trim(),
      address: address?.trim()
    })
    sendXml(res, 201, { data: supplier })
  } catch (error) {
    console.error('Error creating supplier:', error.message)
    sendXml(res, 500, { error: 'Failed to create supplier', message: error.message })
  }
}

exports.updateSupplier = async (req, res) => {
  try {
    const service = new SupplierService()
    const body = req.body.supplier || {}
    const name = body.name
    const contactEmail = body.contactemail
    const address = body.address

    const updated = await service.update(req.params.id, {
      name: name?.trim(),
      contactEmail: contactEmail?.trim(),
      address: address?.trim()
    })
    sendXml(res, 200, { data: updated })
  } catch (error) {
    console.error('Error updating supplier:', error.message)
    sendXml(res, 404, { error: 'Supplier not found' })
  }
}

exports.deleteSupplier = async (req, res) => {
  try {
    const service = new SupplierService()
    await service.delete(req.params.id)
    sendXml(res, 200, { message: 'Supplier deleted successfully' })
  } catch (error) {
    console.error('Error deleting supplier:', error.message)
    sendXml(res, 404, { error: 'Supplier not found or cannot be deleted' })
  }
}

module.exports = exports
