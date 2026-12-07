
import { useEffect, useMemo, useState } from 'react';
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaChalkboardTeacher
} from 'react-icons/fa';

import {
  getProfesseurs,
  createProfesseur,
  updateProfesseur,
  deleteProfesseur
} from '../services/professeursService';

const emptyForm = {
  nom_complet: '',
  telephone: '',
  status: 'actif'
};

function Professeurs() {
  const [professeurs, setProfesseurs] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  async function loadProfesseurs() {
    try {
      setLoading(true);
      setError('');

      const response = await getProfesseurs();
      setProfesseurs(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de charger les professeurs.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfesseurs();
  }, []);

  const filteredProfesseurs = useMemo(() => {
    const query = search.toLowerCase().trim();

    return professeurs.filter((professeur) =>
      [
        professeur.nom_complet,
        professeur.telephone,
        professeur.status
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [professeurs, search]);

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setValidationErrors({});
    setShowModal(true);
  }

  function openEditModal(professeur) {
    setEditingId(professeur.id);

    setForm({
      nom_complet: professeur.nom_complet || '',
      telephone: professeur.telephone || '',
      status: professeur.status || 'actif'
    });

    setValidationErrors({});
    setShowModal(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setValidationErrors({});

      if (editingId !== null) {
        await updateProfesseur(editingId, form);
      } else {
        await createProfesseur(form);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadProfesseurs();
    } catch (err) {
      if (err.response?.status === 422) {
        setValidationErrors(err.response.data.errors || {});
      } else {
        setError(
          err.response?.data?.message ||
          "Une erreur s'est produite lors de l'enregistrement."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Voulez-vous vraiment supprimer ce professeur ?')) {
      return;
    }

    try {
      setError('');
      await deleteProfesseur(id);
      await loadProfesseurs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de supprimer ce professeur.'
      );
    }
  }

  function getFieldError(field) {
    return validationErrors[field]?.[0];
  }

  return (
    <div className="eleves-page">
      <div className="eleves-header">
        <div>
          <h2>Gestion des professeurs</h2>
          <p>Consultez et gérez les professeurs du centre.</p>
        </div>

        <button className="btn-primary" onClick={openAddModal}>
          <FaPlus />
          Ajouter un professeur
        </button>
      </div>

      {error && <div className="api-error">{error}</div>}

      <div className="eleves-toolbar">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Rechercher un professeur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="eleves-count">
          {filteredProfesseurs.length} professeur(s)
        </span>
      </div>

      <div className="table-container">
        <table className="eleves-table">
          <thead>
            <tr>
              <th>Professeur</th>
              <th>Téléphone</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="empty-table">
                  Chargement des professeurs...
                </td>
              </tr>
            ) : filteredProfesseurs.length > 0 ? (
              filteredProfesseurs.map((professeur) => (
                <tr key={professeur.id}>
                  <td>
                    <div className="eleve-name">
                      <div className="eleve-avatar">
                        <FaChalkboardTeacher />
                      </div>
                      <strong>{professeur.nom_complet}</strong>
                    </div>
                  </td>

                  <td>{professeur.telephone}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        professeur.status === 'actif'
                          ? 'status-active'
                          : 'status-inactive'
                      }`}
                    >
                      {professeur.status}
                    </span>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="btn-edit"
                        title="Modifier"
                        onClick={() => openEditModal(professeur)}
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="btn-delete"
                        title="Supprimer"
                        onClick={() => handleDelete(professeur.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-table">
                  Aucun professeur trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="eleve-modal">
            <div className="modal-header">
              <h3>
                {editingId !== null
                  ? 'Modifier un professeur'
                  : 'Ajouter un professeur'}
              </h3>

              <button
                className="modal-close"
                type="button"
                onClick={() => setShowModal(false)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Nom complet</label>
                  <input
                    name="nom_complet"
                    value={form.nom_complet}
                    onChange={handleChange}
                    required
                  />
                  {getFieldError('nom_complet') && (
                    <small className="field-error">
                      {getFieldError('nom_complet')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Téléphone</label>
                  <input
                    name="telephone"
                    value={form.telephone}
                    onChange={handleChange}
                    required
                  />
                  {getFieldError('telephone') && (
                    <small className="field-error">
                      {getFieldError('telephone')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Statut</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="actif">Actif</option>
                    <option value="inactif">Inactif</option>
                  </select>
                  {getFieldError('status') && (
                    <small className="field-error">
                      {getFieldError('status')}
                    </small>
                  )}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? 'Enregistrement...'
                    : editingId !== null
                      ? 'Enregistrer'
                      : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Professeurs;
