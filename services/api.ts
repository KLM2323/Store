import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ── Auth ──
export const authAPI = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  getMe: () => api.get("/auth/me"),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put("/auth/change-password", { currentPassword, newPassword }),
};

// ── Users ──
export const userAPI = {
  getAll: () => api.get("/users"),
  create: (data: { name: string; email: string; password: string; role: string }) =>
    api.post("/users", data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
};

// ── Inventory ──
export const inventoryAPI = {
  getAll: (params?: Record<string, string>) => api.get("/inventory", { params }),
  getById: (id: string) => api.get(`/inventory/${id}`),
  create: (data: any) => api.post("/inventory", data),
  update: (id: string, data: any) => api.put(`/inventory/${id}`, data),
  delete: (id: string) => api.delete(`/inventory/${id}`),
  getCategories: () => api.get("/inventory/categories"),
  getLocations: () => api.get("/inventory/locations"),
  getSummary: () => api.get("/inventory/summary"),
};

// ── Stock Entries ──
export const stockEntryAPI = {
  getAll: (params?: Record<string, string>) => api.get("/stock-entries", { params }),
  getMyEntries: () => api.get("/stock-entries/my-entries"),
  create: (data: { item: string; entryType: string; quantity: number; remarks?: string }) =>
    api.post("/stock-entries", data),
};

// ── Audit Logs ──
export const auditLogAPI = {
  getAll: (params?: Record<string, string>) => api.get("/audit-logs", { params }),
};

export default api;
