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
      message: error.message,
      data: error.response?.data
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
    return axiosInstance.get(`/produits/${id}`);
  },

  create: (produit) => {
    console.log('Creating product:', produit);
    // ✅ S'assurer que les données sont au bon format pour le backend
    const payload = {
      name: produit.name,
      description: produit.description,
      price: parseFloat(produit.price),
      quantity: parseInt(produit.quantity)
    };
    console.log('Product payload:', payload);
    return axiosInstance.post('/produits', payload);
  },

  update: (id, produit) => {
    console.log('Updating product:', id);
    // ✅ S'assurer que les données sont au bon format pour le backend
    const payload = {
      name: produit.name,
      description: produit.description,
      price: parseFloat(produit.price),
      quantity: parseInt(produit.quantity)
    };
    console.log('Product update payload:', payload);
    return axiosInstance.put(`/produits/${id}`, payload);
  },

  delete: (id) => {
    console.log('Deleting product:', id);
    return axiosInstance.delete(`/produits/${id}`);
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
    return axiosInstance.get(`/commandes/${id}`);
  },

  create: (commandeData) => {
    // ✅ VALIDATION ET FORMATAGE STRICT
    console.log('🔍 Creating order - Input:', commandeData);

    // Vérifier que lignes existe et n'est pas vide
    if (!commandeData.lignes || !Array.isArray(commandeData.lignes) || commandeData.lignes.length === 0) {
      console.error('❌ Erreur: lignes manquantes ou vides');
      return Promise.reject(new Error('La commande doit contenir au moins un produit'));
    }

    // ✅ FORMAT EXACT attendu par le backend:
    // { lignes: [{ produitId: Long, quantite: Integer }] }
    const payload = {
      lignes: commandeData.lignes.map((ligne, index) => {
        // Validation de chaque ligne
        if (!ligne.produitId || ligne.produitId <= 0) {
          console.error(`❌ Ligne ${index}: produitId invalide`, ligne);
          throw new Error(`Ligne ${index}: ID produit invalide`);
        }
        if (!ligne.quantite || ligne.quantite < 1) {
          console.error(`❌ Ligne ${index}: quantite invalide`, ligne);
          throw new Error(`Ligne ${index}: Quantité invalide`);
        }

        return {
          produitId: parseInt(ligne.produitId),  // ✅ S'assurer que c'est un nombre
          quantite: parseInt(ligne.quantite)      // ✅ S'assurer que c'est un nombre
        };
      })
    };

    console.log('✅ Order payload formatted:', JSON.stringify(payload, null, 2));
    console.log('📊 Payload summary:', {
      nombreLignes: payload.lignes.length,
      lignes: payload.lignes.map(l => `Produit ${l.produitId}: ${l.quantite}x`)
    });

    return axiosInstance.post('/commandes', payload);
  }
};

export default axiosInstance;