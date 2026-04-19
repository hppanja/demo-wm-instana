// Supplier Model Layer - Service abstraction for Instana tracing
const { PrismaClient } = require('@prisma/client')

class SupplierService {
  constructor() {
    this.client = new PrismaClient()
  }

  /**
   * Fetch all suppliers with their purchase orders (denormalized for UI)
   */
  async findAll() {
    return await this.client.supplier.findMany({
      include: { purchaseOrders: true },
      orderBy: { createdAt: 'desc' }
    })
  }

  /**
   * Fetch a single supplier by ID with relations
   */
  async findById(id) {
    return await this.client.supplier.findUniqueOrThrow({ where: { id } })
  }

  /**
   * Create a new supplier
   */
  async create(data) {
    const now = new Date().toISOString()
    return await this.client.supplier.create({
      data: { ...data, createdAt: now, updatedAt: now },
      include: { purchaseOrders: true }
    })
  }

  /**
   * Update an existing supplier
   */
  async update(id, data) {
    const now = new Date().toISOString()
    return await this.client.supplier.update({ where: { id }, data })
  }

  /**
   * Delete a supplier (with cascade to purchase orders)
   */
  async delete(id) {
    await this.client.supplier.delete({ where: { id } })
  }

  close() {
    return this.client.$disconnect()
  }
}

module.exports = SupplierService
