/**
 * api.js
 * Central API client.
 *
 * ── HOW TO CONNECT YOUR REAL EXPRESS BACKEND ──────────────────────────────
 * 1. Copy .env.example to .env in the project root.
 * 2. Set VITE_API_BASE_URL to your API origin, e.g.
 *    VITE_API_BASE_URL=https://your-backend.onrender.com/api
 * 3. Set VITE_USE_MOCK=false
 * 4. Restart the dev server (`npm run dev`) — Vite only reads .env on start.
 *
 * That's it — every function in habitsApi.js / progressApi.js / reportsApi.js
 * already calls request() below, hitting the real routes from your backend
 * spec. On Vercel, set the same two variables under Project Settings →
 * Environment Variables (no quotes, no trailing slash on the URL).
 * ────────────────────────────────────────────────────────────────────────
 */

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
export const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const MOCK_LATENCY_MS = 380;

/** Simulates network latency so loading states are visible/testable in mock mode. */
export function mockDelay(ms = MOCK_LATENCY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getToken() {
  return localStorage.getItem("habitflow_token");
}

/**
 * Thin fetch wrapper used by every *Api.js file once USE_MOCK is false.
 * Handles JSON, auth header, and consistent error shape.
 */
export async function request(path, { method = "GET", body, params } = {}) {
  let url = `${BASE_URL}${path}`;

  if (params) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null)
    ).toString();
    if (query) url += `?${query}`;
  }

  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}
