import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor - add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
    getMe: () => api.get('/auth/me'),
    updatePassword: (data) => api.put('/auth/password', data)
};

// Shop APIs
export const shopAPI = {
    get: () => api.get('/shop'),
    update: (data) => api.put('/shop', data)
};

// Metal Rates APIs
export const ratesAPI = {
    getToday: () => api.get('/rates'),
    set: (data) => api.post('/rates', data),
    getHistory: (params) => api.get('/rates/history', { params }),
    getForDate: (date) => api.get(`/rates/date/${date}`)
};

// Dealers APIs
export const dealersAPI = {
    getAll: (params) => api.get('/dealers', { params }),
    getOne: (id) => api.get(`/dealers/${id}`),
    create: (data) => api.post('/dealers', data),
    update: (id, data) => api.put(`/dealers/${id}`, data),
    delete: (id) => api.delete(`/dealers/${id}`),
    getAccount: (id, params) => api.get(`/dealers/${id}/account`, { params })
};

// Products APIs
export const productsAPI = {
    getAll: (params) => api.get('/products', { params }),
    getOne: (id) => api.get(`/products/${id}`),
    create: (data) => api.post('/products', data),
    update: (id, data) => api.put(`/products/${id}`, data),
    delete: (id) => api.delete(`/products/${id}`)
};

// Inventory APIs
export const inventoryAPI = {
    get: () => api.get('/inventory'),
    adjust: (data) => api.post('/inventory/adjust', data),
    setOpening: (data) => api.post('/inventory/opening', data)
};

// Entries APIs
export const entriesAPI = {
    getAll: (params) => api.get('/entries', { params }),
    getOne: (id) => api.get(`/entries/${id}`),
    create: (data) => api.post('/entries', data),
    finalize: (id) => api.post(`/entries/${id}/finalize`),
    delete: (id, reason) => api.delete(`/entries/${id}`, { data: { reason } })
};

// Reports APIs
export const reportsAPI = {
    getDashboard: () => api.get('/reports/dashboard'),
    getOutstanding: (params) => api.get('/reports/outstanding', { params }),
    getDaily: (params) => api.get('/reports/daily', { params }),
    getStock: () => api.get('/reports/stock')
};

export default api;
