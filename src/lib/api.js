// Vite proxies this path locally; Vercel rewrites it in production.
// Keeping requests same-origin also keeps session cookies on the frontend host.
const API_BASE_URL = '/api';
export default API_BASE_URL;
