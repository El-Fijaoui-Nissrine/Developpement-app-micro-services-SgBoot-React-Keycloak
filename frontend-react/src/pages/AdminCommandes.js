import React, { useState, useEffect } from 'react';
import { commandeService } from '../services/api';
import './MesCommandes.css';

const AdminCommandes = () => {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCommande, setSelectedCommande] = useState(null);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    loadCommandes();
  }, []);

  const loadCommandes = async () => {
    try {
      setLoading(true);
      const response = await commandeService.getAll();

      // ✅ Validation et conversion des données
      const commandesValides = (response.data || []).map(c => ({
        ...c,
        montantTotal: parseFloat(c.montantTotal) || 0,
        lignes: (c.lignes || []).map(l => ({
          ...l,
          prix: parseFloat(l.prix) || 0,
          quantite: parseInt(l.quantite) || 0
        }))
      }));

      setCommandes(commandesValides);
    } catch (err) {
      alert('Erreur lors du chargement des commandes');
      console.error('Erreur:', err);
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
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString || 'Date inconnue';
    }
  };

  const filteredCommandes = filter === 'ALL'
    ? commandes
    : commandes.filter(c => c.statut === filter);

  const stats = {
    total: commandes.length,
    validees: commandes.filter(c => c.statut === 'VALIDEE').length,
    enCours: commandes.filter(c => ['EN_PREPARATION', 'EXPEDIEE'].includes(c.statut)).length,
    livrees: commandes.filter(c => c.statut === 'LIVREE').length
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  return (
    <div className="admin-container">
      <div className="page-header">
        <h1>📊 Toutes les Commandes</h1>
      </div>

      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.validees}</span>
          <span className="stat-label">Validées</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.enCours}</span>
          <span className="stat-label">En cours</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.livrees}</span>
          <span className="stat-label">Livrées</span>
        </div>
      </div>

      <div className="filter-bar" style={{ marginBottom: '1.5rem' }}>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="form-control"
          style={{ maxWidth: '300px' }}
        >
          <option value="ALL">Toutes les commandes</option>
          <option value="EN_ATTENTE">En attente</option>
          <option value="VALIDEE">Validées</option>
          <option value="EN_PREPARATION">En préparation</option>
          <option value="EXPEDIEE">Expédiées</option>
          <option value="LIVREE">Livrées</option>
          <option value="ANNULEE">Annulées</option>
        </select>
      </div>

      {filteredCommandes.length === 0 ? (
        <div className="empty-state">
          <p>Aucune commande {filter !== 'ALL' ? 'pour ce filtre' : ''}</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Client</th>
                <th>Date</th>
                <th>Articles</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCommandes.map((commande) => {
                const montant = parseFloat(commande.montantTotal) || 0;

                return (
                  <tr key={commande.id}>
                    <td>#{commande.id}</td>
                    <td>{commande.userEmail || 'Non spécifié'}</td>
                    <td>{formatDate(commande.dateCommande)}</td>
                    <td>{(commande.lignes || []).length} article(s)</td>
                    <td><strong>{montant.toFixed(2)} €</strong></td>
                    <td>
                      <span className={`badge ${getStatutBadgeClass(commande.statut)}`}>
                        {commande.statut || 'INCONNU'}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedCommande(commande)}
                        className="btn btn-primary btn-small"
                      >
                        👁️ Détails
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedCommande && (
        <div className="modal" onClick={() => setSelectedCommande(null)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Détails de la commande #{selectedCommande.id}</h2>
              <button className="btn-close" onClick={() => setSelectedCommande(null)}>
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
                      <td><strong>Client ID:</strong></td>
                      <td>{selectedCommande.userId || 'Non spécifié'}</td>
                    </tr>
                    <tr>
                      <td><strong>Email:</strong></td>
                      <td>{selectedCommande.userEmail || 'Non spécifié'}</td>
                    </tr>
                    <tr>
                      <td><strong>Date:</strong></td>
                      <td>{formatDate(selectedCommande.dateCommande)}</td>
                    </tr>
                    <tr>
                      <td><strong>Statut:</strong></td>
                      <td>
                        <span className={`badge ${getStatutBadgeClass(selectedCommande.statut)}`}>
                          {selectedCommande.statut || 'INCONNU'}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="detail-section">
                <h3>Articles commandés</h3>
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
                    {(selectedCommande.lignes || []).map((ligne, index) => {
                      const prix = parseFloat(ligne.prix) || 0;
                      const quantite = parseInt(ligne.quantite) || 0;
                      const total = prix * quantite;

                      return (
                        <tr key={ligne.id || index}>
                          <td>{ligne.produitNom || 'Produit inconnu'}</td>
                          <td>{prix.toFixed(2)} €</td>
                          <td>{quantite}</td>
                          <td><strong>{total.toFixed(2)} €</strong></td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'right' }}>
                        <strong>Montant total:</strong>
                      </td>
                      <td>
                        <strong className="total-amount">
                          {(parseFloat(selectedCommande.montantTotal) || 0).toFixed(2)} €
                        </strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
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

export default AdminCommandes;