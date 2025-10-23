import axios from 'axios';

// Vite exposes env variables under import.meta.env
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true
});

export default api;
export { API_BASE_URL };