import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { authenticated, user, isAdmin, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🏪 Entreprise Shop
        </Link>

        {authenticated && (
          <ul className="navbar-menu">
            <li className="navbar-item">
              <Link to="/produits" className="navbar-link">
                📦 Produits
              </Link>
            </li>

            {isAdmin() && (
              <li className="navbar-item">
                <Link to="/admin/produits" className="navbar-link">
                  ⚙️ Gestion Produits
                </Link>
              </li>
            )}

            <li className="navbar-item">
              <Link to="/commandes" className="navbar-link">
                🛒 Mes Commandes
              </Link>
            </li>

            {isAdmin() && (
              <li className="navbar-item">
                <Link to="/admin/commandes" className="navbar-link">
                  📊 Toutes les Commandes
                </Link>
              </li>
            )}
          </ul>
        )}

        <div className="navbar-actions">
          {authenticated ? (
            <>
              <span className="navbar-user">
                👤 {user?.firstName || user?.username}
                {isAdmin() && <span className="badge-admin">ADMIN</span>}
              </span>
              <button onClick={logout} className="btn btn-logout">
                Déconnexion
              </button>
            </>
          ) : null}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;