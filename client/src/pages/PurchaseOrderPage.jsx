import React, { useState, useEffect } from 'react'
import apiClient from '../services/api'

const PurchaseOrderPage = () => {
  const [orders, setOrders] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    supplierId: '',
    orderDate: new Date().toISOString().split('T')[0],
    totalAmount: '',
    status: 'PENDING',
    notes: ''
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOrders()
    fetchSuppliers()
  }, [])

  const fetchSuppliers = async () => {
    try {
      const response = await apiClient.get('/suppliers')
      setSuppliers(response.data.data || response.data || [])
    } catch (error) {
      console.error('Failed to fetch suppliers:', error)
    }
  }

  const fetchOrders = async () => {
    try {
      const response = await apiClient.get('/purchase-orders')
      setOrders(response.data.data || response.data || [])
    } catch (error) {
      console.error('Failed to fetch purchase orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => ({
    pending: 'badge-status-pending',
    approved: 'badge-status-approved',
    delivered: 'badge-status-delivered',
    cancelled: 'badge-status-cancelled'
  })[status.toLowerCase()] || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (formData.id) {
        await apiClient.put(`/purchase-orders/${formData.id}`, formData)
      } else {
        await apiClient.post('/purchase-orders', formData)
      }
      setFormData({ supplierId: '', orderDate: new Date().toISOString().split('T')[0], totalAmount: '', status: 'PENDING', notes: '' })
      setShowForm(false)
      fetchOrders()
    } catch (error) {
      console.error('Failed to save purchase order:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return
    try {
      await apiClient.delete(`/purchase-orders/${id}`)
      fetchOrders()
    } catch (error) {
      console.error('Failed to delete purchase order:', error)
    }
  }

  const renderTable = () => (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th>ID</th>
            <th>Supplier</th>
            <th>Order Date</th>
            <th>Total Amount</th>
            <th>Status</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td><strong>{order.supplier?.name || 'Unknown'}</strong></td>
              <td>{new Date(order.orderDate).toLocaleDateString()}</td>
              <td>${parseFloat(order.totalAmount).toFixed(2)}</td>
              <td>
                <span className={`badge ${getStatusBadge(order.status)}`}>
                  {order.status}
                </span>
              </td>
              <td>{order.notes || '—'}</td>
              <td>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary me-1"
                  onClick={() => { setShowForm(true); setFormData(order) }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger ms-1"
                  onClick={() => handleDelete(order.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  if (loading) return <div className="text-center py-5">Loading purchase orders...</div>
  if (!orders.length) renderTable()

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Purchase Orders</h2>
        {!showForm ? (
          <button type="button" className="btn btn-primary me-3" onClick={() => setShowForm(true)}>
            + Add Purchase Order
          </button>
        ) : null}
      </div>

      {orders.length > 0 && renderTable()}

      {showForm && (
        <div className="card mt-4">
          <div className="card-header bg-primary text-white">
            {formData.id ? 'Edit Purchase Order' : 'Add New Purchase Order'}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <input
                type="hidden"
                name="id"
                value={formData.id || ''}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              />

              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="supplierId" className="form-label">Supplier *</label>
                  <select
                    id="supplierId"
                    className="form-select"
                    value={formData.supplierId}
                    onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                    required
                  >
                    <option value="">Select a Supplier</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label htmlFor="orderDate" className="form-label">Order Date</label>
                  <input
                    type="date"
                    id="orderDate"
                    className="form-control"
                    value={formData.orderDate}
                    onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="totalAmount" className="form-label">Total Amount *</label>
                  <input
                    type="number"
                    id="totalAmount"
                    className="form-control form-control-lg"
                    step="0.01"
                    min="0"
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="status" className="form-label">Status</label>
                  <select
                    id="status"
                    className="form-select"
                    value={formData.status || 'PENDING'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="notes" className="form-label">Notes</label>
                <textarea
                  id="notes"
                  className="form-control"
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              {formData.id && (
                <button
                  type="button"
                  className="btn btn-secondary me-2"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="btn btn-success">
                {formData.id ? 'Update' : 'Create'} Purchase Order
              </button>
            </form>

            {/* Auto-populate suppliers dropdown */}
            {showForm && orders.length > 0 && (
              <div className="mt-3 text-muted small">
                Showing form with existing purchase orders for reference.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Show suppliers list when adding a PO */}
      {showForm && !formData.id && (
        <div className="card mt-3">
          <div className="card-header bg-info text-white">
            Available Suppliers
          </div>
          <div className="card-body">
            <p className="mb-2">Select a supplier from the dropdown above to create a new purchase order.</p>
            <ul className="list-group">
              {suppliers.map((s) => (
                <li key={s.id} className="list-group-item d-flex justify-content-between align-items-center">
                  {s.name}
                  <span className="badge bg-secondary">{s.purchaseOrders?.length || 0} orders</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  )
}

export default PurchaseOrderPage
