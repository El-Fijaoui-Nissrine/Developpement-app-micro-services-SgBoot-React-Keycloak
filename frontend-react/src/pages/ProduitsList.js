import React, { useState, useEffect } from 'react';
import { produitService, commandeService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './ProduitsList.css';

const ProduitsList = () => {
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [panier, setPanier] = useState([]);
  const [showPanier, setShowPanier] = useState(false);
  const [commandeEnCours, setCommandeEnCours] = useState(false);
  const { isAdmin, isClient } = useAuth();

  useEffect(() => {
    loadProduits();
  }, []);

  const loadProduits = async () => {
    try {
      setLoading(true);
      const response = await produitService.getAll();

      // ✅ Map des champs backend (anglais) vers frontend (français)
      const produitsValides = (response.data || []).map(p => ({
        id: p.id,
        nom: p.name || 'Produit sans nom',
        description: p.description || '',
        prix: parseFloat(p.price) || 0,
        quantiteStock: parseInt(p.quantity) || 0
      }));

      console.log('Produits chargés:', produitsValides);
      setProduits(produitsValides);
      setError(null);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      console.error('Load products error:', err);
    } finally {
      setLoading(false);
    }
  };

  const ajouterAuPanier = (produit) => {
    if (produit.quantiteStock <= 0) {
      alert('Ce produit est en rupture de stock');
      return;
    }

    const produitDansPanier = panier.find(item => item.id === produit.id);
    const quantiteDansPanier = produitDansPanier ? produitDansPanier.quantite : 0;

    if (quantiteDansPanier >= produit.quantiteStock) {
      alert(`Stock insuffisant! Il ne reste que ${produit.quantiteStock} unité(s) disponible(s)`);
      return;
    }

    const produitNettoye = {
      id: produit.id,
      nom: produit.nom,
      prix: parseFloat(produit.prix) || 0,
      quantiteStock: parseInt(produit.quantiteStock) || 0
    };

    if (produitDansPanier) {
      setPanier(panier.map(item =>
        item.id === produitNettoye.id
          ? { ...item, quantite: item.quantite + 1 }
          : item
      ));
    } else {
      setPanier([...panier, { ...produitNettoye, quantite: 1 }]);
    }

    console.log('Produit ajouté au panier:', produitNettoye);
  };

  const modifierQuantite = (produitId, delta) => {
    setPanier(panier.map(item => {
      if (item.id === produitId) {
        const nouvelleQuantite = Math.max(1, item.quantite + delta);

        const produit = produits.find(p => p.id === produitId);
        if (produit && nouvelleQuantite > produit.quantiteStock) {
          alert(`Stock insuffisant! Il ne reste que ${produit.quantiteStock} unité(s) disponible(s)`);
          return item;
        }

        return { ...item, quantite: nouvelleQuantite };
      }
      return item;
    }).filter(item => item.quantite > 0));
  };

  const retirerDuPanier = (produitId) => {
    setPanier(panier.filter(item => item.id !== produitId));
  };

  const viderPanier = () => {
    if (panier.length === 0) return;
    if (window.confirm('Voulez-vous vraiment vider votre panier ?')) {
      setPanier([]);
    }
  };

  const totalPanier = panier.reduce(
    (total, item) => {
      const prix = parseFloat(item.prix) || 0;
      const quantite = parseInt(item.quantite) || 0;
      return total + (prix * quantite);
    },
    0
  );

  const passerCommande = async () => {
    if (panier.length === 0) {
      alert('Votre panier est vide!');
      return;
    }

    if (!isClient()) {
      alert('Vous devez être connecté en tant que CLIENT pour passer commande');
      return;
    }

    if (!window.confirm(`Confirmer la commande de ${panier.length} article(s) pour ${totalPanier.toFixed(2)} € ?`)) {
      return;
    }

    setCommandeEnCours(true);

    try {
      // ✅ CORRECTION CRITIQUE : Envoyer SEULEMENT produitId et quantite
      // Le backend récupère automatiquement le nom et le prix depuis product-service
      const commandeData = {
        lignes: panier.map(item => ({
          produitId: item.id,
          quantite: item.quantite
          // ❌ NE PAS envoyer produitNom ni prix
        }))
      };

      console.log('🔍 DEBUG - Commande à envoyer:');
      console.log('Nombre d\'articles:', panier.length);
      console.log('Données brutes du panier:', panier);
      console.log('Payload formaté:', JSON.stringify(commandeData, null, 2));
      console.log('Token présent:', !!localStorage.getItem('token'));

      const response = await commandeService.create(commandeData);

      alert('✅ Commande créée avec succès!');
      console.log('Commande créée:', response.data);

      setPanier([]);
      setShowPanier(false);

      // Rafraîchir les produits pour mettre à jour les stocks
      await loadProduits();

    } catch (error) {
      console.error('Erreur lors de la commande:', error);
      console.error('Détails de l\'erreur:', error.response?.data);

      if (error.response?.status === 403) {
        alert('❌ Accès refusé. Vous devez être connecté en tant que CLIENT pour passer commande.');
      } else if (error.response?.status === 400) {
        const errorMessage = error.response.data?.message ||
                           error.response.data?.error ||
                           'Données de commande invalides';
        alert(`❌ Erreur: ${errorMessage}`);
      } else if (error.response?.status === 404) {
        alert('❌ Un ou plusieurs produits sont introuvables.');
      } else if (error.message.includes('Network Error')) {
        alert('❌ Impossible de se connecter au serveur. Vérifiez votre connexion internet.');
      } else {
        alert('❌ Erreur lors de la création de la commande');
      }
    } finally {
      setCommandeEnCours(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement des produits...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-message">{error}</p>
        <button onClick={loadProduits} className="btn btn-primary">
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="produits-container">
      <div className="page-header">
        <h1>📦 Catalogue des Produits</h1>
        {!isAdmin() && panier.length > 0 && (
          <div className="panier-indicator">
            <button
              className="btn btn-primary"
              onClick={() => setShowPanier(!showPanier)}
            >
              🛒 Panier ({panier.length}) - {totalPanier.toFixed(2)} €
            </button>
          </div>
        )}
      </div>

      {produits.length === 0 ? (
        <div className="empty-state">
          <p>Aucun produit disponible pour le moment</p>
        </div>
      ) : (
        <div className="produits-grid">
          {produits.map((produit) => {
            const prix = parseFloat(produit.prix) || 0;
            const stock = parseInt(produit.quantiteStock) || 0;
            const produitDansPanier = panier.find(item => item.id === produit.id);
            const quantiteDansPanier = produitDansPanier ? produitDansPanier.quantite : 0;

            return (
              <div key={produit.id} className="produit-card">
                <div className="produit-header">
                  <h3>{produit.nom || 'Produit sans nom'}</h3>
                  {stock > 0 ? (
                    <span className="badge badge-success">En stock ({stock})</span>
                  ) : (
                    <span className="badge badge-danger">Rupture</span>
                  )}
                </div>

                <p className="produit-description">
                  {produit.description || 'Aucune description'}
                </p>

                <div className="produit-footer">
                  <div className="produit-info">
                    <span className="produit-prix">
                      {prix.toFixed(2)} €
                    </span>
                    <span className="produit-stock">
                      {quantiteDansPanier > 0 && (
                        <span className="panier-quantity-indicator">
                          Dans le panier: {quantiteDansPanier}
                        </span>
                      )}
                    </span>
                  </div>

                  {!isAdmin() && stock > 0 && (
                    <button
                      onClick={() => ajouterAuPanier(produit)}
                      className="btn btn-primary btn-small"
                      disabled={quantiteDansPanier >= stock}
                      title={quantiteDansPanier >= stock ? 'Quantité maximale atteinte' : 'Ajouter au panier'}
                    >
                      {quantiteDansPanier >= stock ? 'Max atteint' : 'Ajouter au panier'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showPanier && (
        <div className="panier-modal" onClick={() => setShowPanier(false)}>
          <div className="panier-content" onClick={(e) => e.stopPropagation()}>
            <div className="panier-header">
              <h2>🛒 Mon Panier</h2>
              <button
                className="btn-close"
                onClick={() => setShowPanier(false)}
                aria-label="Fermer le panier"
              >
                ✕
              </button>
            </div>

            {panier.length === 0 ? (
              <div className="panier-vide">
                <p>Votre panier est vide</p>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowPanier(false)}
                >
                  Continuer vos achats
                </button>
              </div>
            ) : (
              <>
                <div className="panier-items">
                  {panier.map((item) => {
                    const prix = parseFloat(item.prix) || 0;
                    const quantite = parseInt(item.quantite) || 0;
                    const sousTotal = prix * quantite;
                    const produit = produits.find(p => p.id === item.id);
                    const stockDisponible = produit ? produit.quantiteStock : 0;

                    return (
                      <div key={item.id} className="panier-item">
                        <div className="panier-item-info">
                          <h4>{item.nom || 'Produit'}</h4>
                          <div className="panier-item-details">
                            <span className="panier-item-prix">
                              {prix.toFixed(2)} €
                            </span>
                            {quantite > stockDisponible && (
                              <span className="stock-warning">
                                Stock max: {stockDisponible}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="panier-item-actions">
                          <button
                            onClick={() => modifierQuantite(item.id, -1)}
                            className="btn btn-small"
                            disabled={quantite <= 1}
                          >
                            -
                          </button>
                          <span className="panier-item-quantite">
                            {quantite}
                          </span>
                          <button
                            onClick={() => modifierQuantite(item.id, 1)}
                            className="btn btn-small"
                            disabled={quantite >= stockDisponible}
                          >
                            +
                          </button>
                          <button
                            onClick={() => retirerDuPanier(item.id)}
                            className="btn btn-danger btn-small"
                            title="Retirer du panier"
                          >
                            🗑️
                          </button>
                        </div>

                        <div className="panier-item-total">
                          {sousTotal.toFixed(2)} €
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="panier-summary">
                  <div className="panier-total">
                    <div className="total-label">
                      <strong>Total:</strong>
                      <button
                        onClick={viderPanier}
                        className="btn btn-link btn-small"
                      >
                        Vider le panier
                      </button>
                    </div>
                    <span className="total-amount">
                      {totalPanier.toFixed(2)} €
                    </span>
                  </div>

                  <div className="panier-footer">
                    <button
                      className="btn btn-secondary"
                      onClick={() => setShowPanier(false)}
                    >
                      Continuer mes achats
                    </button>
                    <button
                      className="btn btn-success btn-large"
                      onClick={passerCommande}
                      disabled={commandeEnCours || panier.length === 0}
                    >
                      {commandeEnCours ? (
                        <>
                          <span className="spinner-small"></span>
                          Traitement...
                        </>
                      ) : (
                        `Commander (${totalPanier.toFixed(2)} €)`
                      )}
                    </button>
                  </div>

                  {panier.some(item => {
                    const produit = produits.find(p => p.id === item.id);
                    return produit && item.quantite > produit.quantiteStock;
                  }) && (
                    <div className="alert alert-warning">
                      ⚠️ Certains articles dépassent le stock disponible. Veuillez ajuster les quantités.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProduitsList;