import React, { useState, useEffect } from 'react'
import api, { api as apiClient } from '../services/api'

const SupplierPage = () => {
  const [suppliers, setSuppliers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', contactEmail: '', address: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSuppliers()
  }, [])

  const fetchSuppliers = async () => {
    try {
      const response = await apiClient.get('/suppliers')
      setSuppliers(response.data.data || response.data || [])
    } catch (error) {
      console.error('Failed to fetch suppliers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (formData.id) {
        await apiClient.put(`/suppliers/${formData.id}`, formData)
      } else {
        await apiClient.post('/suppliers', formData)
      }
      setFormData({ name: '', contactEmail: '', address: '' })
      setShowForm(false)
      fetchSuppliers()
    } catch (error) {
      console.error('Failed to save supplier:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure?')) return
    try {
      await apiClient.delete(`/suppliers/${id}`)
      fetchSuppliers()
    } catch (error) {
      console.error('Failed to delete supplier:', error)
    }
  }

  const renderTable = () => (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th>Name</th>
            <th>Contact Email</th>
            <th>Address</th>
            <th>Purchase Orders Count</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((supplier) => (
            <tr key={supplier.id}>
              <td><strong>{supplier.name}</strong></td>
              <td>{supplier.contactEmail || '—'}</td>
              <td>{supplier.address || '—'}</td>
              <td>
                <span className="badge bg-info">{supplier.purchaseOrders?.length || 0}</span>
              </td>
              <td>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary me-1"
                  onClick={() => { setShowForm(true); setFormData(supplier) }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger ms-1"
                  onClick={() => handleDelete(supplier.id)}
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

  if (loading) return <div className="text-center py-5">Loading suppliers...</div>
  if (!suppliers.length) renderTable()

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Suppliers</h2>
        {!showForm ? (
          <button type="button" className="btn btn-primary me-3" onClick={() => setShowForm(true)}>
            + Add Supplier
          </button>
        ) : null}
      </div>

      {suppliers.length > 0 && renderTable()}

      {showForm && (
        <div className="card mt-4">
          <div className="card-header bg-primary text-white">
            {formData.id ? 'Edit Supplier' : 'Add New Supplier'}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Name *</label>
                <input
                  type="text"
                  id="name"
                  className="form-control form-control-lg"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="contactEmail" className="form-label">Contact Email</label>
                <input
                  type="email"
                  id="contactEmail"
                  className="form-control"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="address" className="form-label">Address</label>
                <input
                  type="text"
                  id="address"
                  className="form-control"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
                {formData.id ? 'Update' : 'Create'} Supplier
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default SupplierPage
