import axios from "axios";

// Your backend has no API gateway yet (see the architecture review) - each
// service is reached directly on its own port. Centralizing the ports here
// means there's exactly one place to update if that changes later.
export const SERVICE_URLS = {
  auth: process.env.REACT_APP_AUTH_URL || "http://localhost:8080",
  flights: process.env.REACT_APP_FLIGHTS_URL || "http://localhost:8098",
  bookings: process.env.REACT_APP_BOOKINGS_URL || "http://localhost:8099",
  addons: process.env.REACT_APP_ADDONS_URL || "http://localhost:8000",
  tickets: process.env.REACT_APP_TICKETS_URL || "http://localhost:8084",
};

const TOKEN_KEY = "casata_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}


let onUnauthorized = () => {};
export function registerUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

function createApiClient(baseURL) {
  const instance = axios.create({ baseURL });

  instance.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        onUnauthorized();
      }
      return Promise.reject(error);
    }
  );

  return instance;
}

export const authApi = createApiClient(SERVICE_URLS.auth);
export const flightsApi = createApiClient(SERVICE_URLS.flights);
export const bookingsApi = createApiClient(SERVICE_URLS.bookings);
export const addonsApi = createApiClient(SERVICE_URLS.addons);
export const ticketsApi = createApiClient(SERVICE_URLS.tickets);

// Central place to turn an Axios error into a plain string a component can
// just render - your five services don't all share one error shape yet
// (see the review), so this normalizes the common cases.
export function extractErrorMessage(error) {
  if (!error.response) {
    return "Couldn't reach the server. Check your connection and try again.";
  }
  const data = error.response.data;
  if (typeof data === "string") return data;
  if (data && typeof data.message === "string") return data.message;
  if (data && typeof data.error === "string") return data.error;
  return "Something went wrong. Please try again.";
}
