import axios from "axios";

export const DEFAULT_TIMEOUT_MS = 30000;
export const AI_CHAT_TIMEOUT_MS = 45000;
export const AI_GENERATION_TIMEOUT_MS = 60000;
export const UPLOAD_TIMEOUT_MS = 120000;

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1",
  timeout: DEFAULT_TIMEOUT_MS,
});

const PUBLIC_AUTH_ENDPOINTS = [
  "/auth/login",
  "/auth/signup",
  "/auth/forgot-password",
  "/auth/verify-reset-token",
  "/auth/reset-password",
];

const PUBLIC_AUTH_PAGES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
];

export function getApiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;

  if (error.code === "ERR_CANCELED") {
    return "Request was canceled.";
  }

  if (error.code === "ECONNABORTED") {
    return "The request took too long to respond. Please try a shorter question/topic or try again.";
  }

  if (!error.response) {
    return "Unable to reach the server. Please make sure the backend is running and try again.";
  }

  const detail = error.response?.data?.detail;

  if (typeof detail === "string" && detail.trim()) {
    return detail.trim();
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item?.msg) {
          return String(item.msg).replace(/^Value error,\s*/i, "").trim();
        }
        return null;
      })
      .filter(Boolean);

    if (messages.length > 0) {
      return messages.join(" • ");
    }
  }

  const status = error.response?.status;
  if (status === 401) return "Invalid email or password.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "Requested resource was not found.";
  if (status === 409) return "An account with this email already exists.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status === 503) return "Service is temporarily unavailable. Please try again shortly.";
  if (status === 504) return "The AI service timed out. Please try again with a shorter prompt or topic.";
  if (status >= 500) return "A server error occurred. Please try again later.";

  return error.message || fallback;
}

// Auto-attach JWT bearer token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired/unauthorized sessions cleanly without wiping auth form errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isPublicAuthRequest = PUBLIC_AUTH_ENDPOINTS.some((endpoint) =>
      requestUrl.includes(endpoint)
    );
    const isOnPublicAuthPage = PUBLIC_AUTH_PAGES.some((page) =>
      window.location.pathname.startsWith(page)
    );

    if (status === 401 && !isPublicAuthRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));

      if (!isOnPublicAuthPage) {
        window.history.replaceState(null, "", "/login");
      }
    }

    return Promise.reject(error);
  }
);

export default API;
