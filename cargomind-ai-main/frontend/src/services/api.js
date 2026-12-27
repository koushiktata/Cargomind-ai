// Axios or Fetch wrapper for API integration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const TOKEN_KEY = 'cargomind-token';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);

export const signOut = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event('signed-out'));
};

export const signIn = async (username, password) => {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(typeof body.detail === 'string' ? body.detail : "Sign-in failed.");
  }
  sessionStorage.setItem(TOKEN_KEY, (await res.json()).token);
};

// Every other request carries the sign-in token
const authFetch = async (path, options = {}) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${getToken()}` }
  });
  if (res.status === 401) signOut();
  return res;
};

export const aiService = {
  getInvestigationReport: async (trackingNumber) => {
    const res = await authFetch(`/ai/investigation/${trackingNumber}`);
    if (!res.ok) throw new Error("Failed to fetch investigation report");
    return res.json();
  },

  evaluateRisk: async (data) => {
    const res = await authFetch(`/ai/evaluate-risk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Failed to evaluate risk");
    return res.json();
  },

  askAgent: async (message, sessionId) => {
    const res = await authFetch(`/agent/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, session_id: sessionId })
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(typeof body.detail === 'string' ? body.detail : "The agent could not answer.");
    }
    return res.json();
  },

  getStats: async () => {
    const res = await authFetch(`/stats/`);
    if (!res.ok) throw new Error("Could not load statistics.");
    return res.json();
  },

  listShipments: async () => {
    const res = await authFetch(`/shipments/`);
    if (!res.ok) throw new Error("Could not load shipments.");
    return res.json();
  },

  createShipment: async (shipment) => {
    const res = await authFetch(`/shipments/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shipment)
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(typeof body.detail === 'string' ? body.detail : "Check the fields and try again.");
    }
    return res.json();
  },

  getSealInspection: async (trackingNumber) => {
    const res = await authFetch(`/inspections/${trackingNumber}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Could not load the saved inspection.");
    return res.json();
  },

  createSealInspection: async (trackingNumber, originalFile, currentFile) => {
    const formData = new FormData();
    formData.append("original_image", originalFile);
    formData.append("current_image", currentFile);

    const res = await authFetch(`/inspections/${trackingNumber}`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(typeof body.detail === 'string' ? body.detail : "The inspection failed.");
    }
    return res.json();
  }
};
