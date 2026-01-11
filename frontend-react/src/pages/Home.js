import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const { authenticated, login, user, isAdmin } = useAuth();
  const navigate = useNavigate();

  if (authenticated) {
    return (
      <div className="home-container">
        <div className="welcome-card">
          <h1>Bienvenue {user?.firstName || user?.username} ! 👋</h1>
          <p className="welcome-subtitle">
            {isAdmin()
              ? "Vous êtes connecté en tant qu'administrateur"
              : "Vous êtes connecté en tant que client"}
          </p>

          <div className="quick-actions">
            <h2>Actions rapides</h2>
            <div className="action-grid">
              <div className="action-card" onClick={() => navigate('/produits')}>
                <span className="action-icon">📦</span>
                <h3>Voir les produits</h3>
                <p>Parcourir le catalogue</p>
              </div>

              <div className="action-card" onClick={() => navigate('/commandes')}>
                <span className="action-icon">🛒</span>
                <h3>Mes commandes</h3>
                <p>Voir l'historique</p>
              </div>

              {isAdmin() && (
                <>
                  <div className="action-card" onClick={() => navigate('/admin/produits')}>
                    <span className="action-icon">⚙️</span>
                    <h3>Gérer les produits</h3>
                    <p>Ajouter / Modifier</p>
                  </div>

                  <div className="action-card" onClick={() => navigate('/admin/commandes')}>
                    <span className="action-icon">📊</span>
                    <h3>Toutes les commandes</h3>
                    <p>Vue administrative</p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="stats-section">
            <h2>Statistiques</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-value">--</span>
                <span className="stat-label">Produits disponibles</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">--</span>
                <span className="stat-label">Mes commandes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1 className="landing-title">
          Bienvenue sur Entreprise Shop 🏪
        </h1>
        <p className="landing-subtitle">
          Votre plateforme de gestion de produits et commandes
        </p>

        <div className="features">
          <div className="feature">
            <span className="feature-icon">🔒</span>
            <h3>Sécurisé</h3>
            <p>Authentification avec Keycloak</p>
          </div>
          <div className="feature">
            <span className="feature-icon">⚡</span>
            <h3>Rapide</h3>
            <p>Architecture microservices</p>
          </div>
          <div className="feature">
            <span className="feature-icon">🎯</span>
            <h3>Simple</h3>
            <p>Interface intuitive</p>
          </div>
        </div>

        <button onClick={login} className="btn btn-primary btn-large">
          Se connecter
        </button>

        <div className="demo-accounts">
          <p>Comptes de démonstration :</p>
          <ul>
            <li><strong>Admin:</strong> admin / admin123</li>
            <li><strong>Client:</strong> client1 / client123</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Home;