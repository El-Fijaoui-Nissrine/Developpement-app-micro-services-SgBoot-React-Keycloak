import axios from 'axios';
import keycloak from '../keycloak';

const API_URL = 'http://localhost:8080/api';

// Configuration Axios
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Intercepteur pour ajouter le token JWT
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('Request to:', config.url);

    if (keycloak && keycloak.token) {
      config.headers.Authorization = `Bearer ${keycloak.token}`;
      console.log('Token attached to request');
    } else {
      console.warn('No token available');
    }

    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status, response.config.url);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.error('API Error:', {
      status: error.response?.status,
      url: error.config?.url,
      message: error.message
    });

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await keycloak.updateToken(-1);
        originalRequest.headers.Authorization = `Bearer ${keycloak.token}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed, redirecting to login');
        keycloak.login();
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 403) {
      console.error('Access forbidden - insufficient permissions');
    }

    if (error.response?.status >= 500) {
      console.error('Server error');
    }

    return Promise.reject(error);
  }
);

// ========== PRODUITS ==========
export const produitService = {
  getAll: () => {
    console.log('Fetching all products...');
    return axiosInstance.get('/produits');
  },

  getById: (id) => {
    console.log('Fetching product:', id);
    return axiosInstance.get(`/produits/${id}`); // ✅ Corrigé
  },

  create: (produit) => {
    console.log('Creating product:', produit);
    return axiosInstance.post('/produits', produit);
  },

  update: (id, produit) => {
    console.log('Updating product:', id);
    return axiosInstance.put(`/produits/${id}`, produit); // ✅ Corrigé
  },

  delete: (id) => {
    console.log('Deleting product:', id);
    return axiosInstance.delete(`/produits/${id}`); // ✅ Corrigé
  }
};

// ========== COMMANDES ==========
export const commandeService = {
  getAll: () => {
    console.log('Fetching all orders...');
    return axiosInstance.get('/commandes');
  },

  getMesCommandes: () => {
    console.log('Fetching my orders...');
    return axiosInstance.get('/commandes/mes-commandes');
  },

  getById: (id) => {
    console.log('Fetching order:', id);
    return axiosInstance.get(`/commandes/${id}`); // ✅ Corrigé
  },

  create: (commande) => {
    console.log('Creating order:', commande);
    return axiosInstance.post('/commandes', commande);
  }
};

export default axiosInstance;