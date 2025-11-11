import axios from "axios";

export const http = axios.create({
  baseURL: process.env.API_BASE_URL || "http://localhost:3000", // ✅ use your local API
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Logging interceptors (optional)
http.interceptors.request.use((config) => {
  console.log(`[HTTP] ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("[HTTP ERROR]", err.message);
    return Promise.reject(err);
  }
);
