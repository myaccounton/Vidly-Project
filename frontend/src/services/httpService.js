import axios from "axios";
import { toast } from "react-toastify";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");


const baseURL =
  process.env.REACT_APP_API_URL ||
  (isLocalhost
    ? "http://localhost:10000/api"
    : "https://vidly-backend-r69q.onrender.com/api");

axios.defaults.baseURL = baseURL;
axios.defaults.timeout = 60000;

// RESPONSE INTERCEPTOR
axios.interceptors.response.use(
  response => response,
  error => {
    const expectedError =
      error.response &&
      error.response.status >= 400 &&
      error.response.status < 500;

    if (!expectedError) {
      toast.error("An unexpected error occurred.");
    }

    return Promise.reject(error);
  }
);

// JWT helpers
function setJwt(jwt) {
  axios.defaults.headers.common["x-auth-token"] = jwt;
}

function clearJwt() {
  delete axios.defaults.headers.common["x-auth-token"];
}

function wakeUpServer() {
  if (typeof fetch !== "function") return;
  fetch(`${baseURL}/health`).catch(() => {});
}

export { wakeUpServer };

export default {
  get: axios.get,
  post: axios.post,
  put: axios.put,
  delete: axios.delete,
  setJwt,
  clearJwt
};