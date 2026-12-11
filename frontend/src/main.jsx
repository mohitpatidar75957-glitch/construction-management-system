import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// In-memory 30s GET cache for /api/ requests so switching sidebar tabs is instant
const apiGetCache = new Map();
const CACHE_TTL_MS = 30000;
const origFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  let url = typeof input === "string" ? input : input?.url || "";
  if ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && url.includes("construction-management-system-6gn3.onrender.com/api")) {
    url = url.replace("https://construction-management-system-6gn3.onrender.com/api", "http://localhost:5000/api");
    if (typeof input === "string") input = url;
  }
  const method = (init?.method || (typeof input !== "string" && input?.method) || "GET").toUpperCase();
  if (url.includes("/api/")) {
    let companyId = null;
    try {
      const saved = JSON.parse(localStorage.getItem("sitepilot_user") || localStorage.getItem("user") || "null");
      if (saved && saved.companyId) companyId = saved.companyId;
    } catch (_) {}
    if (companyId) {
      init = {
        ...init,
        headers: {
          ...(init.headers || {}),
          "x-company-id": String(companyId)
        }
      };
    }
    if (method !== "GET") {
      apiGetCache.clear();
      return origFetch(input, init);
    }
    const cacheKey = companyId ? `${companyId}:${url}` : url;
    const cached = apiGetCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return new Response(cached.body, { status: cached.status, headers: cached.headers });
    }
    const res = await origFetch(input, init);
    if (res.ok) {
      const clone = res.clone();
      const body = await clone.text();
      apiGetCache.set(cacheKey, { body, status: res.status, headers: { "Content-Type": res.headers.get("Content-Type") || "application/json" }, ts: Date.now() });
    }
    return res;
  }
  return origFetch(input, init);
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
