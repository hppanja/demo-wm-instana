import React from 'react'
import '../styles/index.css'

const Navbar = ({ current, onChange }) => {
  const pages = [
    { id: 'suppliers', label: 'Suppliers' },
    { id: 'purchase-orders', label: 'Purchase Orders' }
  ]

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary sticky-top">
      <div className="container-fluid px-4">
        <a className="navbar-brand" href="#">Instana Demo</a>

        <div className="d-flex">
          {pages.map((page) => (
            <button
              key={page.id}
              type="button"
              className={`btn btn-outline-light me-2 ${current === page.id ? 'active' : ''}`}
              onClick={() => onChange(page.id)}
            >
              {page.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
