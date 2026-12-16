import axios from "axios";

/* ------------------------------------------------------------------
   Real backend client (Spring Boot). Every service in this folder uses it.
   VITE_API_URL is set in .env  (default http://localhost:8080/api)
------------------------------------------------------------------- */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
});

// Send the login token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("his_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn backend errors into plain Error objects with a readable message.
// err.status = HTTP status, err.code = backend error code (e.g. SLOT_TAKEN)
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    // Token expired / invalid: clear the session and go to the login page
    const isLoginCall = error.config?.url?.includes("/auth/login");
    if (status === 401 && !isLoginCall) {
      localStorage.removeItem("his_token");
      localStorage.removeItem("his_user");
      if (window.location.pathname !== "/login") window.location.assign("/login");
    }

    let message;
    if (!error.response) {
      message = "Cannot reach the server. Check that the backend is running.";
    } else if (data?.fieldErrors && Object.keys(data.fieldErrors).length) {
      message = Object.values(data.fieldErrors).join(" ");
    } else {
      message = data?.message || (status === 403 ? "You don't have permission to do this." : `Something went wrong (${status}).`);
    }

    const err = new Error(message);
    err.status = status;
    err.code = data?.code;
    return Promise.reject(err);
  }
);

export default api;

// Role of the signed-in user (used by services whose endpoint depends on the role)
export const currentRole = () => {
  try {
    return JSON.parse(localStorage.getItem("his_user"))?.role || null;
  } catch {
    return null;
  }
};
