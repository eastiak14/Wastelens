// API service layer — all backend calls go through here
const BASE = '/api';
const TOKEN_KEY = 'wastelens_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  login: (payload) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  getMe: () => request('/auth/me'),

  // Admin Restaurant Inventory & System Control
  getAdminOverview: () => request('/admin/overview'),
  createAdminProduct: (payload) => request('/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  updateAdminProduct: (id, payload) => request(`/admin/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),
  deleteAdminProduct: (id) => request(`/admin/products/${id}`, {
    method: 'DELETE',
  }),

  // Dashboard
  getDashboard: () => request('/dashboard'),

  // Inventory
  getInventory: () => request('/inventory'),
  getHighRisk: () => request('/inventory/risk'),

  // Forecast
  getForecastAll: () => request('/forecast/all'),
  getForecast: (productId, days = 7) => request('/forecast', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, days })
  }),

  // Agents
  runAgents: () => request('/agents/run', { method: 'POST' }),
  getAgentDecisions: () => request('/agents/decisions'),

  // Pricing
  getPricingRecommendations: () => request('/pricing/recommendations'),
  approvePricing: (id) => request(`/pricing/approve/${id}`, { method: 'POST' }),
  rejectPricing: (id) => request(`/pricing/reject/${id}`, { method: 'POST' }),

  // Simulation
  runSimulation: (config = {}) => request('/simulation/run', {
    method: 'POST',
    body: JSON.stringify(config)
  }),

  // RAG Market Intelligence
  queryRAG: (query, category) => request('/rag/query', {
    method: 'POST',
    body: JSON.stringify({ query, category })
  }),
  getKnowledge: () => request('/rag/knowledge'),
  addKnowledge: (payload) => request('/rag/knowledge', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  // Vision
  analyzeShelf: (imageBase64, mimeType = 'image/jpeg') => request('/vision/analyze', {
    method: 'POST',
    body: JSON.stringify({ image_base64: imageBase64, mime_type: mimeType })
  }),
  analyzeShelfDemo: () => request('/vision/analyze', { method: 'POST', body: '{}' }),

  // Copilot
  chatCopilot: (message, history = []) => request('/copilot/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history })
  }),
};

export function createEventSource() {
  return new EventSource('/api/events');
}
