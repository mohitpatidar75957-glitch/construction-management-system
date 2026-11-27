// Advanced Modules API Client
const API_BASE = '/api/modules';

export const modulesApi = {
  // Vendors
  getVendors: async () => {
    const res = await fetch(`${API_BASE}/vendors`);
    return res.json();
  },
  createVendor: async (data) => {
    const res = await fetch(`${API_BASE}/vendors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Purchase Orders
  getPurchaseOrders: async () => {
    const res = await fetch(`${API_BASE}/purchase-orders`);
    return res.json();
  },
  createPurchaseOrder: async (data) => {
    const res = await fetch(`${API_BASE}/purchase-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  updatePurchaseOrderStatus: async (id, status, approval_by) => {
    const res = await fetch(`${API_BASE}/purchase-orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, approval_by })
    });
    return res.json();
  },

  // Daily Site Activity (DSR)
  getDailyActivities: async () => {
    const res = await fetch(`${API_BASE}/daily-activities`);
    return res.json();
  },
  createDailyActivity: async (data) => {
    const res = await fetch(`${API_BASE}/daily-activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Project Tasks (Gantt)
  getTasks: async () => {
    const res = await fetch(`${API_BASE}/tasks`);
    return res.json();
  },
  createTask: async (data) => {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // BOQ Estimates
  getBoq: async () => {
    const res = await fetch(`${API_BASE}/boq`);
    return res.json();
  },
  createBoq: async (data) => {
    const res = await fetch(`${API_BASE}/boq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Cash Book
  getCashBook: async () => {
    const res = await fetch(`${API_BASE}/cashbook`);
    return res.json();
  },
  createCashBookEntry: async (data) => {
    const res = await fetch(`${API_BASE}/cashbook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Safety
  getSafety: async () => {
    const res = await fetch(`${API_BASE}/safety`);
    return res.json();
  },
  createSafety: async (data) => {
    const res = await fetch(`${API_BASE}/safety`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Documents
  getDocuments: async () => {
    const res = await fetch(`${API_BASE}/documents`);
    return res.json();
  },
  createDocument: async (data) => {
    const res = await fetch(`${API_BASE}/documents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  }
};
