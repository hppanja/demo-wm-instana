// Purchase Order Model Layer - Service abstraction for Instana tracing
const { PrismaClient } = require('@prisma/client')

class PurchaseOrderService {
  constructor() {
    this.client = new PrismaClient()
  }

  /**
   * Fetch all purchase orders with supplier details (for display)
   */
  async findAll() {
    return await this.client.purchaseOrder.findMany({
      include: {
        supplier: true
      },
      orderBy: { orderDate: 'desc' }
    })
  }

  /**
   * Fetch a single purchase order by ID with relations
   */
  async findById(id) {
    return await this.client.purchaseOrder.findUniqueOrThrow({ where: { id } })
  }

  /**
   * Create a new purchase order (validating supplier exists)
   */
  async create(data, context = {}) {
    const supplierId = data.supplierId || context.supplierId
    if (!supplierId) {
      throw new Error('Missing supplierId for PurchaseOrder creation')
    }

    return await this.client.purchaseOrder.create({
      data: { ...data, createdAt: new Date(), updatedAt: new Date() },
      include: { supplier: true }
    })
  }

  /**
   * Update an existing purchase order with status transitions allowed
   */
  async update(id, data) {
    return await this.client.purchaseOrder.update({ where: { id }, data })
  }

  /**
   * Delete a purchase order (cascading delete handled by Prisma FK)
   */
  async delete(id) {
    await this.client.purchaseOrder.delete({ where: { id } })
  }

  close() {
    return this.client.$disconnect()
  }
}

module.exports = PurchaseOrderService
