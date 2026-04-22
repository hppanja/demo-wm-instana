import axios from 'axios'

const API_BASE = '/api'

// Create axios instance with defaults
const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'X-Trace-Context': Math.random().toString(36).substring(2) // Instana trace context
  }
})

// Request interceptor for adding trace headers
apiClient.interceptors.request.use((config) => {
  const traceId = performance.now()
  config.headers['x-trace-context'] = `${traceId}-${Math.random().toString(36).substring(2, 8)}`
  config.headers['x-request-start'] = Date.now()
  return config
})

// Response interceptor for logging (debugging traces)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    // Instana can capture errors from here too
    return Promise.reject(error)
  }
)

// Export API methods
export const api = {
  suppliers: {
    getAll: () => apiClient.get('/suppliers'),
    getById: (id) => apiClient.get(`/suppliers/${id}`),
    create: (data) => apiClient.post('/suppliers', data),
    update: (id, data) => apiClient.put(`/suppliers`, data),
    delete: (id) => apiClient.delete(`/suppliers`, {params:{id}})
  },
  purchaseOrders: {
    getAll: () => apiClient.get('/purchase-orders'),
    getById: (id) => apiClient.get(`/purchase-orders/${id}`),
    create: (data) => apiClient.post('/purchase-orders', data),
    update: (id, data) => apiClient.put(`/purchase-orders`, data),
    delete: (id) => apiClient.delete(`/purchase-orders`, {params:{id}})
  }
}

export default apiClient
