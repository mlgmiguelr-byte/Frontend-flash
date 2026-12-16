const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(sessionStorage.getItem('flashToken') ? {Authorization: `Bearer ${sessionStorage.getItem('flashToken')}`} : {}), ...(options.headers || {}) },
    });
  } catch {
    throw new Error('Não foi possível conectar à API. Verifique se o backend está ativo.');
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('json') ? await response.json() : null;
  if (response.status === 401 && path !== "/auth/login") { sessionStorage.removeItem("flashToken"); window.dispatchEvent(new Event("flash-expired")); }
  if (!response.ok) throw new Error(data?.detail || data?.error || `Erro HTTP ${response.status}`);
  return data;
}

export const api = {
  professor: code => request('/auth/professor',{method:'POST',body:JSON.stringify({code})}),
  deleteUser: id => request(`/auth/users/${id}`,{method:'DELETE'}),
  setUserActive: (id,active) => request(`/auth/users/${id}`,{method:'PATCH',body:JSON.stringify({active})}),
  login: (payload) => request("/auth/login", {method:"POST",body:JSON.stringify(payload)}),
  me: () => request("/auth/me"),
  logout: () => request("/auth/logout", {method:"POST"}),
  users: () => request("/auth/users"),
  createUser: payload => request("/auth/users", {method:"POST",body:JSON.stringify(payload)}),
  health: () => request('/health'),
  getOrders: () => request('/orders'),
  createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrderStatus: (id, status) => request(`/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteOrder: (id) => request(`/orders/${id}`, { method: 'DELETE' }),
  getProducts: () => request('/products'),
  getCustomers: () => request('/customers'),
  createCustomer: (payload) => request('/customers', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCustomer: (id) => request(`/customers/${id}`, { method: 'DELETE' }),
  createProduct: (payload) => request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) => request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deactivateProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};
