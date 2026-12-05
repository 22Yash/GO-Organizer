import { jwtDecode } from "jwt-decode";

export const clearAuthStorage = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const decodeValidToken = (token) => {
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    if (!decoded || typeof decoded !== "object" || !decoded.userId) {
      return null;
    }
    if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
};

export const apiFetch = async (path, options = {}) => {
  const baseUrl = import.meta.env.VITE_API_URL || "";
  const url = `${baseUrl}${path}`;
  const token = localStorage.getItem("token");

  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    clearAuthStorage();
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    let errorMessage = `Request failed (${res.status})`;
    try {
      const data = await res.clone().json();
      errorMessage = data?.error || data?.message || errorMessage;
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(errorMessage);
  }

  return res;
};
