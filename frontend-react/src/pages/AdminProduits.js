import React, { useState, useEffect } from 'react';
import { produitService } from '../services/api';
import './AdminProduits.css';

const AdminProduits = () => {
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduit, setEditingProduit] = useState(null);
  const [formData, setFormData] = useState({
    name: '',      // ✅ Changé de "nom" à "name" (anglais pour le backend)
    description: '',
    price: '',     // ✅ Changé de "prix" à "price"
    quantity: ''   // ✅ Changé de "quantiteStock" à "quantity"
  });

  useEffect(() => {
    loadProduits();
  }, []);

  const loadProduits = async () => {
    try {
      setLoading(true);
      const response = await produitService.getAll();

      // ✅ CORRECTION : Map des noms
      const produitsValides = (response.data || []).map(p => ({
        ...p,
        // Map pour l'affichage frontend
        nom: p.name || 'Sans nom',
        prix: parseFloat(p.price) || 0,
        quantiteStock: parseInt(p.quantity) || 0
      }));

      console.log('Produits admin chargés:', produitsValides);
      setProduits(produitsValides);
    } catch (err) {
      alert('Erreur lors du chargement des produits');
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // ✅ CORRECTION : Données en anglais pour le backend
      const produitData = {
        name: formData.name.trim(),          // ✅ name au lieu de nom
        description: formData.description.trim(),
        price: parseFloat(formData.price),   // ✅ price au lieu de prix
        quantity: parseInt(formData.quantity) // ✅ quantity au lieu de quantiteStock
      };

      console.log('Envoi du produit:', produitData);

      if (editingProduit) {
        await produitService.update(editingProduit.id, produitData);
        alert('Produit modifié avec succès');
      } else {
        await produitService.create(produitData);
        alert('Produit créé avec succès');
      }

      closeModal();
      loadProduits();
    } catch (err) {
      alert('Erreur lors de la sauvegarde du produit');
      console.error('Erreur sauvegarde:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      return;
    }

    try {
      await produitService.delete(id);
      alert('Produit supprimé avec succès');
      loadProduits();
    } catch (err) {
      alert('Erreur lors de la suppression du produit');
      console.error('Erreur suppression:', err);
    }
  };

  const openModal = (produit = null) => {
    if (produit) {
      setEditingProduit(produit);
      setFormData({
        name: produit.name || '',        // ✅ name
        description: produit.description || '',
        price: produit.price || '',      // ✅ price
        quantity: produit.quantity || '' // ✅ quantity
      });
    } else {
      setEditingProduit(null);
      setFormData({
        name: '',        // ✅
        description: '',
        price: '',       // ✅
        quantity: ''     // ✅
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduit(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      quantity: ''
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  return (
    <div className="admin-container">
      <div className="page-header">
        <h1>⚙️ Gestion des Produits</h1>
        <button onClick={() => openModal()} className="btn btn-success">
          ➕ Ajouter un produit
        </button>
      </div>

      {produits.length === 0 ? (
        <div className="empty-state">
          <p>Aucun produit dans le catalogue</p>
          <button onClick={() => openModal()} className="btn btn-primary">
            Créer le premier produit
          </button>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Description</th>
                <th>Prix</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {produits.map((produit) => {
                const prix = parseFloat(produit.prix) || 0;
                const stock = parseInt(produit.quantiteStock) || 0;

                return (
                  <tr key={produit.id}>
                    <td>{produit.id}</td>
                    <td>{produit.nom || 'Sans nom'}</td>
                    <td>{produit.description || 'Sans description'}</td>
                    <td>{prix.toFixed(2)} €</td>
                    <td>
                      <span className={`badge ${stock > 0 ? 'badge-success' : 'badge-danger'}`}>
                        {stock}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => openModal(produit)}
                        className="btn btn-primary btn-small"
                      >
                        ✏️ Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(produit.id)}
                        className="btn btn-danger btn-small"
                      >
                        🗑️ Supprimer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduit ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
              <button className="btn-close" onClick={closeModal}>✕</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Nom du produit *</label>
                <input
                  type="text"
                  id="name"
                  name="name"          // ✅ name
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength="3"
                  maxLength="100"
                  className="form-control"
                  placeholder="Ex: Ordinateur portable"
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  maxLength="500"
                  rows="3"
                  className="form-control"
                  placeholder="Ex: Ordinateur haute performance..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Prix (€) *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"        // ✅ price
                    value={formData.price}
                    onChange={handleChange}
                    required
                    min="0.01"
                    step="0.01"
                    className="form-control"
                    placeholder="999.99"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="quantity">Quantité en stock *</label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"      // ✅ quantity
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                    min="0"
                    className="form-control"
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={closeModal} className="btn btn-secondary">
                  Annuler
                </button>
                <button type="submit" className="btn btn-success">
                  {editingProduit ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProduits;