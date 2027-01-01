/**
 * Centralized API Client for The City Developments Backend
 */
const API = {
  async request(url, options = {}) {
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include'
    });
    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const data = isJson ? await res.json() : await res.text();
    if (!res.ok) {
      const msg = (data && data.error) ? data.error : `HTTP ${res.status}`;
      const error = new Error(msg);
      error.status = res.status;
      throw error;
    }
    return data;
  },

  // Auth
  login(email, password) {
    return this.request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  logout() {
    return this.request('/api/auth/logout', { method: 'POST' });
  },
  me() {
    return this.request('/api/auth/me');
  },
  updateAccount(payload) {
    return this.request('/api/auth/account', { method: 'PUT', body: JSON.stringify(payload) });
  },
  changePassword(currentPassword, newPassword) {
    return this.request('/api/auth/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) });
  },

  // Projects
  getProjects(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/api/projects${qs ? '?' + qs : ''}`);
  },
  createProject(payload) {
    return this.request('/api/projects', { method: 'POST', body: JSON.stringify(payload) });
  },
  updateProject(id, payload) {
    return this.request(`/api/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  },
  setSpotlight(id) {
    return this.request(`/api/projects/${encodeURIComponent(id)}/spotlight`, { method: 'PATCH' });
  },
  deleteProject(id) {
    return this.request(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  // Leaders
  getLeaders() {
    return this.request('/api/leaders');
  },
  createLeader(payload) {
    return this.request('/api/leaders', { method: 'POST', body: JSON.stringify(payload) });
  },
  updateLeader(id, payload) {
    return this.request(`/api/leaders/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  },
  deleteLeader(id) {
    return this.request(`/api/leaders/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  // Values
  getValues() {
    return this.request('/api/values');
  },
  createValue(payload) {
    return this.request('/api/values', { method: 'POST', body: JSON.stringify(payload) });
  },
  updateValue(id, payload) {
    return this.request(`/api/values/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  },
  deleteValue(id) {
    return this.request(`/api/values/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  // Inquiries
  submitInquiry(payload) {
    return this.request('/api/inquiries', { method: 'POST', body: JSON.stringify(payload) });
  },
  getInquiries(status = 'all') {
    const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return this.request(`/api/inquiries${qs}`);
  },
  updateInquiryStatus(id, status) {
    return this.request(`/api/inquiries/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },
  deleteInquiry(id) {
    return this.request(`/api/inquiries/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  // Settings
  getSettings() {
    return this.request('/api/settings');
  },
  updateSettings(payload) {
    return this.request('/api/settings', { method: 'PUT', body: JSON.stringify(payload) });
  }
};

window.API = API;
