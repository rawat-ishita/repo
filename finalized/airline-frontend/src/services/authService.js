import { authApi } from "../api/axios";

export async function register({ name, email, password }) {
  const { data } = await authApi.post("/auth/register", { name, email, password });
  return data;
}

export async function login({ email, password }) {
  const { data } = await authApi.post("/auth/login", { email, password });
  return data; // { message, token }
}

// Decodes the JWT payload client-side just to read the subject (email) and
// expiry for UI purposes (e.g. showing the logged-in email, or proactively
// logging out an expired session). This does NOT verify the signature -
// the backend is the only thing that actually trusts this token.
export function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

export function isTokenExpired(token) {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  return Date.now() >= decoded.exp * 1000;
}
