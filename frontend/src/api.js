const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

const getToken = () => localStorage.getItem('daizo_token')
const authHeaders = () => {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const safeJson = async (res) => {
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(body.error || 'Erreur réseau')
  }
  return body
}

const request = (path, options = {}) => {
  const init = {
    headers: { 'Content-Type': 'application/json', ...authHeaders(), ...options.headers },
    ...options,
  }
  return fetch(`${API_BASE}${path}`, init).then(safeJson)
}

export const fetchProducts = () => request('/api/v1/products')
export const fetchProduct = (id) => request(`/api/v1/products/${id}`)
export const loginUser = (email, password) => request('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
export const signupUser = (name, email, password, password_confirmation) => request('/api/v1/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password, password_confirmation }) })
export const fetchMe = () => request('/api/v1/auth/me')
export const createOrder = (items, details) => request('/api/v1/orders', { method: 'POST', body: JSON.stringify({ items, ...details }) })
export const fetchOrders = () => request('/api/v1/orders')
export const fetchAdminOrders = () => request('/api/v1/admin/orders')
export const updateOrderStatus = (id, status) => request(`/api/v1/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })

export const fetchAdminProducts = () => request('/api/v1/admin/products')

const uploadRequest = (path, formData, method = 'POST') =>
  fetch(`${API_BASE}${path}`, {
    method,
    headers: { ...authHeaders() },
    body: formData,
  }).then(safeJson)

export const createAdminProduct = (formData) => uploadRequest('/api/v1/admin/products', formData)
export const updateAdminProduct = (id, formData) => uploadRequest(`/api/v1/admin/products/${id}`, formData, 'PATCH')

export const deleteAdminProduct = (id) =>
  fetch(`${API_BASE}/api/v1/admin/products/${id}`, {
    method: 'DELETE',
    headers: { ...authHeaders() },
  }).then(async (res) => {
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || 'Erreur réseau')
    }
    return null
  })

export const setToken = (token) => localStorage.setItem('daizo_token', token)
export const removeToken = () => localStorage.removeItem('daizo_token')
