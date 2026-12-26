import axios from 'axios';

// One shared Axios instance for the whole app
export const api = axios.create({
  baseURL: '/api',       // every request starts with /api → Vite proxy → Express
  withCredentials: true, // send the login cookie with every request
  timeout: 10000,        // give up after 10 seconds
});

// Turn every failed request into one simple, readable error
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out'
        : 'Network error — is the server running?');

    const err = new Error(message);
    err.status = error.response?.status; // e.g. 401, 404, 429
    return Promise.reject(err);
  }
);