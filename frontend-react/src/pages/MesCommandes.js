import React, { useState, useEffect } from 'react';
import { commandeService } from '../services/api';
import './MesCommandes.css';

const MesCommandes = () => {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCommande, setSelectedCommande] = useState(null);

  useEffect(() => {
    loadCommandes();
  }, []);

  const loadCommandes = async () => {
    try {
      setLoading(true);
      const response = await commandeService.getMesCommandes();

      // ✅ Validation et conversion sécurisée des données
      const commandesValides = (response.data || []).map(commande => ({
        ...commande,
        id: commande.id || 0,
        userId: commande.userId || 'Non spécifié',
        userEmail: commande.userEmail || 'Non spécifié',
        dateCommande: commande.dateCommande || new Date().toISOString(),
        statut: commande.statut || 'EN_ATTENTE',
        montantTotal: parseFloat(commande.montantTotal) || 0,
        lignes: (commande.lignes || []).map(ligne => ({
          ...ligne,
          id: ligne.id || 0,
          produitId: ligne.produitId || 0,
          produitNom: ligne.produitNom || 'Produit inconnu',
          prix: parseFloat(ligne.prix) || 0,
          quantite: parseInt(ligne.quantite) || 0
        }))
      }));

      console.log('Commandes chargées:', commandesValides);
      setCommandes(commandesValides);
    } catch (err) {
      console.error('Erreur lors du chargement des commandes:', err);
      alert('Erreur lors du chargement des commandes');
    } finally {
      setLoading(false);
    }
  };

  const getStatutBadgeClass = (statut) => {
    const classes = {
      'EN_ATTENTE': 'badge-warning',
      'VALIDEE': 'badge-success',
      'EN_PREPARATION': 'badge-info',
      'EXPEDIEE': 'badge-primary',
      'LIVREE': 'badge-success',
      'ANNULEE': 'badge-danger'
    };
    return classes[statut] || 'badge-secondary';
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Date invalide';
      }
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Date inconnue';
    }
  };

  const calculateLigneTotal = (prix, quantite) => {
    const prixNum = parseFloat(prix) || 0;
    const quantiteNum = parseInt(quantite) || 0;
    return prixNum * quantiteNum;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement de vos commandes...</p>
      </div>
    );
  }

  return (
    <div className="commandes-container">
      <div className="page-header">
        <h1>🛒 Mes Commandes</h1>
        <span className="commandes-count">
          {commandes.length} commande{commandes.length !== 1 ? 's' : ''}
        </span>
      </div>

      {commandes.length === 0 ? (
        <div className="empty-state">
          <p>Vous n'avez pas encore passé de commande</p>
          <a href="/produits" className="btn btn-primary">
            Voir les produits
          </a>
        </div>
      ) : (
        <div className="commandes-list">
          {commandes.map((commande) => {
            const montantTotal = parseFloat(commande.montantTotal) || 0;
            const nombreArticles = commande.lignes ? commande.lignes.length : 0;

            return (
              <div key={commande.id} className="commande-card">
                <div className="commande-header">
                  <div className="commande-info">
                    <h3>Commande #{commande.id}</h3>
                    <span className="commande-date">
                      {formatDate(commande.dateCommande)}
                    </span>
                  </div>
                  <span className={`badge ${getStatutBadgeClass(commande.statut)}`}>
                    {commande.statut}
                  </span>
                </div>

                <div className="commande-body">
                  <div className="commande-summary">
                    <p>
                      <strong>{nombreArticles}</strong> article{nombreArticles !== 1 ? 's' : ''}
                    </p>
                    <p className="commande-montant">
                      Total: <strong>{montantTotal.toFixed(2)} €</strong>
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedCommande(commande)}
                    className="btn btn-primary btn-small"
                  >
                    Voir les détails
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedCommande && (
        <div className="modal" onClick={() => setSelectedCommande(null)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Détails de la commande #{selectedCommande.id}</h2>
              <button
                className="btn-close"
                onClick={() => setSelectedCommande(null)}
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            <div className="commande-details">
              <div className="detail-section">
                <h3>Informations générales</h3>
                <table className="info-table">
                  <tbody>
                    <tr>
                      <td><strong>Numéro:</strong></td>
                      <td>#{selectedCommande.id}</td>
                    </tr>
                    <tr>
                      <td><strong>Date:</strong></td>
                      <td>{formatDate(selectedCommande.dateCommande)}</td>
                    </tr>
                    <tr>
                      <td><strong>Statut:</strong></td>
                      <td>
                        <span className={`badge ${getStatutBadgeClass(selectedCommande.statut)}`}>
                          {selectedCommande.statut}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Email:</strong></td>
                      <td>{selectedCommande.userEmail}</td>
                    </tr>
                    <tr>
                      <td><strong>Montant total:</strong></td>
                      <td><strong>{(parseFloat(selectedCommande.montantTotal) || 0).toFixed(2)} €</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="detail-section">
                <h3>Articles commandés</h3>
                {selectedCommande.lignes && selectedCommande.lignes.length > 0 ? (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Produit</th>
                        <th>Prix unitaire</th>
                        <th>Quantité</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCommande.lignes.map((ligne, index) => {
                        const prixUnitaire = parseFloat(ligne.prix) || 0;
                        const quantite = parseInt(ligne.quantite) || 0;
                        const totalLigne = calculateLigneTotal(ligne.prix, ligne.quantite);

                        return (
                          <tr key={ligne.id || `ligne-${index}`}>
                            <td>{ligne.produitNom}</td>
                            <td>{prixUnitaire.toFixed(2)} €</td>
                            <td>{quantite}</td>
                            <td><strong>{totalLigne.toFixed(2)} €</strong></td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'right' }}>
                          <strong>Montant total de la commande:</strong>
                        </td>
                        <td>
                          <strong className="total-amount">
                            {(parseFloat(selectedCommande.montantTotal) || 0).toFixed(2)} €
                          </strong>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                ) : (
                  <div className="empty-state">
                    <p>Aucun article dans cette commande</p>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setSelectedCommande(null)}
                className="btn btn-secondary"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MesCommandes;