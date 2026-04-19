import React from 'react'
import Navbar from './components/Navbar'
import SupplierPage from './pages/SupplierPage'
import PurchaseOrderPage from './pages/PurchaseOrderPage'
import './styles/index.css'

function App() {
  const [currentPage, setCurrentPage] = React.useState('suppliers')

  return (
    <div className="app">
      <Navbar current={currentPage} onChange={setCurrentPage} />

      <main className="container-fluid py-4 px-4">
        <h1 className="text-center mb-4">Supply Chain Management</h1>

        {currentPage === 'suppliers' && <SupplierPage />}
        {currentPage === 'purchase-orders' && <PurchaseOrderPage />}
      </main>
    </div>
  )
}

export default App
