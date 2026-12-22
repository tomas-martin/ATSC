import axios from "axios";

const rawBase = import.meta.env.VITE_API_URL || "/api";
export const API_BASE_URL = rawBase.replace(/\/+$/, "");

export function apiUrl(path) {
  const cleanPath = String(path || "").replace(/^\/+/, "");
  return `${API_BASE_URL}/${cleanPath}`;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("atsc_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || "";
      if (!url.includes("/auth/login")) {
        localStorage.removeItem("atsc_token");
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
