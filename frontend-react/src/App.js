import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProduitsList from './pages/ProduitsList';
import AdminProduits from './pages/AdminProduits';
import MesCommandes from './pages/MesCommandes';
import AdminCommandes from './pages/AdminCommandes';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />

              <Route
                path="/produits"
                element={
                  <ProtectedRoute>
                    <ProduitsList />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/produits"
                element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <AdminProduits />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/commandes"
                element={
                  <ProtectedRoute requiredRole="CLIENT">
                    <MesCommandes />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/commandes"
                element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <AdminCommandes />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>

          <footer className="footer">
            <p>© 2024 Entreprise Shop - Application Microservices Sécurisée</p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;