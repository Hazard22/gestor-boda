const TOKEN_KEY = 'boda_jd_admin_token';

let onUnauthorizedCallback = null;

export function setOnUnauthorized(cb) {
  onUnauthorizedCallback = cb;
}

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
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token && onUnauthorizedCallback) {
    onUnauthorizedCallback();
  }

  if (!res.ok) {
    throw new Error(data.error || `Error ${res.status}`);
  }

  return data;
}

export const api = {
  auth: {
    check: () => request('/api/auth'),
    login: (password) =>
      request('/api/auth', {
        method: 'POST',
        body: JSON.stringify({ password }),
      }),
  },
  invitados: {
    list: (params = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
      ).toString();
      return request(`/api/invitados${qs ? `?${qs}` : ''}`);
    },
    create: (payload) =>
      request('/api/invitados', { method: 'POST', body: JSON.stringify(payload) }),
    update: (payload) =>
      request('/api/invitados', { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`/api/invitados?id=${id}`, { method: 'DELETE' }),
  },
  presupuesto: {
    get: () => request('/api/presupuesto'),
    create: (payload) =>
      request('/api/presupuesto', { method: 'POST', body: JSON.stringify(payload) }),
    update: (payload) =>
      request('/api/presupuesto', { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`/api/presupuesto?id=${id}`, { method: 'DELETE' }),
  },
  abonos: {
    list: (conceptoId) =>
      request(`/api/abonos${conceptoId ? `?concepto_id=${conceptoId}` : ''}`),
    create: (payload) =>
      request('/api/abonos', { method: 'POST', body: JSON.stringify(payload) }),
    remove: (id) => request(`/api/abonos?id=${id}`, { method: 'DELETE' }),
  },
  kits: {
    list: () => request('/api/kits'),
    create: (payload) =>
      request('/api/kits', { method: 'POST', body: JSON.stringify(payload) }),
    update: (payload) =>
      request('/api/kits', { method: 'PUT', body: JSON.stringify(payload) }),
    selectKit: (id) =>
      request('/api/kits', {
        method: 'PUT',
        body: JSON.stringify({ action: 'select_kit', id }),
      }),
    remove: (id) => request(`/api/kits?id=${id}`, { method: 'DELETE' }),
    addInsumo: (payload) =>
      request('/api/kits', {
        method: 'POST',
        body: JSON.stringify({ action: 'add_insumo', ...payload }),
      }),
    updateInsumo: (payload) =>
      request('/api/kits', {
        method: 'PUT',
        body: JSON.stringify({ action: 'update_insumo', ...payload }),
      }),
    removeInsumo: (id) => request(`/api/kits?type=insumo&id=${id}`, { method: 'DELETE' }),
  },
  cortejo: {
    list: () => request('/api/cortejo'),
    create: (payload) =>
      request('/api/cortejo', { method: 'POST', body: JSON.stringify(payload) }),
    update: (payload) =>
      request('/api/cortejo', { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (id) => request(`/api/cortejo?id=${id}`, { method: 'DELETE' }),
  },
};
