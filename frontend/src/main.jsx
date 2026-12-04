import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// In-memory 30s GET cache for /api/ requests so switching sidebar tabs is instant
const apiGetCache = new Map();
const CACHE_TTL_MS = 30000;
const origFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  const url = typeof input === "string" ? input : input?.url || "";
  const method = (init?.method || (typeof input !== "string" && input?.method) || "GET").toUpperCase();
  if (url.includes("/api/")) {
    if (method !== "GET") {
      apiGetCache.clear();
      return origFetch(input, init);
    }
    const cached = apiGetCache.get(url);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return new Response(cached.body, { status: cached.status, headers: cached.headers });
    }
    const res = await origFetch(input, init);
    if (res.ok) {
      const clone = res.clone();
      const body = await clone.text();
      apiGetCache.set(url, { body, status: res.status, headers: { "Content-Type": res.headers.get("Content-Type") || "application/json" }, ts: Date.now() });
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
