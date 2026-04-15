import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

// ── Auth ──
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  verifyOtp: (data) => api.post("/auth/verify-otp", data),
  getEligibleUsers: () => api.get("/auth/users"),
};

// ── Citoyens ──
export const citoyenAPI = {
  getAll: () => api.get("/citizens"),
  create: (data) => api.post("/citizens", data),
  update: (id, data) => api.put(`/citizens/${id}`, data),
  delete: (id) => api.delete(`/citizens/${id}`),
  uploadPhoto: (id, file) => {
    const fd = new FormData();
    fd.append("file", file);
    return api.post(`/citizens/${id}/photo`, fd);
  },
};

// ── Demandes ──
export const demandeAPI = {
  getAll: () => api.get("/requests"),
  create: (data) => api.post("/requests", data),
  updateStatus: (id, data) => api.put(`/requests/${id}/status`, data),
};

// ── Elections ──
export const electionAPI = {
  getAll: () => api.get("/elections"),
  create: (data) => api.post("/elections", data),
  toggle: (id, isActive) => api.put(`/elections/${id}/toggle`, { isActive }),
};

// ── Candidats ──
export const candidatAPI = {
  getAll: (electionId) => api.get("/candidates", { params: { electionId } }),
  create: (data) => api.post("/candidates", data),
  validate: (id, statut) => api.put(`/candidates/${id}/validate`, { statut }),
  uploadPhoto: (id, file) => {
    const fd = new FormData();
    fd.append("file", file);
    return api.post(`/candidates/${id}/photo`, fd);
  },
};

// ── Vote ──
export const voteAPI = {
  voter: (data) => api.post("/vote", data),
  getResults: (electionId) =>
    api.get("/vote/results", { params: { electionId } }),
};

// ── Dashboard ──
export const dashboardAPI = {
  get: () => api.get("/dashboard"),
};

// ── Fokontany ──
export const fokontanyAPI = {
  getAll: () => api.get("/fokontany"),
};

// ── QR ──
export const verifyAPI = {
  verify: (qrCode) => api.get(`/verify/${qrCode}`),
};

export default api;
