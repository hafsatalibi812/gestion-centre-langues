
import { useEffect, useMemo, useState } from 'react';
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaBook
} from 'react-icons/fa';

import {
  getFormations,
  createFormation,
  updateFormation,
  deleteFormation
} from '../services/formationsService';

const emptyForm = {
  nom: '',
  description: '',
  niveau: '',
  prix: '',
  statut: 'active'
};

function Formations() {
  const [formations, setFormations] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  async function loadFormations() {
    try {
      setLoading(true);
      setError('');

      const response = await getFormations();
      setFormations(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de charger les formations.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFormations();
  }, []);

  const filteredFormations = useMemo(() => {
    const query = search.toLowerCase().trim();

    return formations.filter((formation) =>
      [
        formation.nom,
        formation.description,
        formation.niveau,
        formation.prix,
        formation.statut
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [formations, search]);

  const niveauxExistants = [
    ...new Set(
      formations
        .map((formation) => formation.niveau)
        .filter(Boolean)
    )
  ];

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setValidationErrors({});
    setShowModal(true);
  }

  function openEditModal(formation) {
    setEditingId(formation.id);

    setForm({
      nom: formation.nom || '',
      description: formation.description || '',
      niveau: formation.niveau || '',
      prix: formation.prix || '',
      statut: formation.statut || 'active'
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

      const data = {
        ...form,
        prix: Number(form.prix)
      };

      if (editingId !== null) {
        await updateFormation(editingId, data);
      } else {
        await createFormation(data);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadFormations();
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
    if (!window.confirm('Voulez-vous vraiment supprimer cette formation ?')) {
      return;
    }

    try {
      setError('');
      await deleteFormation(id);
      await loadFormations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de supprimer cette formation.'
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
          <h2>Gestion des formations</h2>
          <p>Consultez et gérez les formations du centre.</p>
        </div>

        <button className="btn-primary" onClick={openAddModal}>
          <FaPlus />
          Ajouter une formation
        </button>
      </div>

      {error && <div className="api-error">{error}</div>}

      <div className="eleves-toolbar">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Rechercher une formation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="eleves-count">
          {filteredFormations.length} formation(s)
        </span>
      </div>

      <div className="table-container">
        <table className="eleves-table">
          <thead>
            <tr>
              <th>Formation</th>
              <th>Niveau</th>
              <th>Prix</th>
              <th>Description</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="empty-table">
                  Chargement des formations...
                </td>
              </tr>
            ) : filteredFormations.length > 0 ? (
              filteredFormations.map((formation) => (
                <tr key={formation.id}>
                  <td>
                    <div className="eleve-name">
                      <div className="eleve-avatar">
                        <FaBook />
                      </div>
                      <strong>{formation.nom}</strong>
                    </div>
                  </td>

                  <td>{formation.niveau || '-'}</td>

                  <td>{Number(formation.prix).toFixed(2)} DH</td>

                  <td>{formation.description || '-'}</td>

                  <td>
                    <span
                      className={`status-badge ${
                        formation.statut === 'active'
                          ? 'status-active'
                          : 'status-inactive'
                      }`}
                    >
                      {formation.statut}
                    </span>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="btn-edit"
                        title="Modifier"
                        onClick={() => openEditModal(formation)}
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="btn-delete"
                        title="Supprimer"
                        onClick={() => handleDelete(formation.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="empty-table">
                  Aucune formation trouvée.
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
                  ? 'Modifier une formation'
                  : 'Ajouter une formation'}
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
                  <label>Nom de la formation</label>
                  <input
                    name="nom"
                    value={form.nom}
                    onChange={handleChange}
                    required
                  />
                  {getFieldError('nom') && (
                    <small className="field-error">
                      {getFieldError('nom')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Niveau</label>
                  <input
                    type="text"
                    name="niveau"
                    list="niveaux-formations"
                    value={form.niveau}
                    onChange={handleChange}
                    placeholder="Saisir ou choisir un niveau"
                  />
                  <datalist id="niveaux-formations">
                    {niveauxExistants.map((niveau) => (
                      <option key={niveau} value={niveau} />
                    ))}
                  </datalist>
                  {getFieldError('niveau') && (
                    <small className="field-error">
                      {getFieldError('niveau')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Prix (DH)</label>
                  <input
                    type="number"
                    name="prix"
                    min="0"
                    step="0.01"
                    value={form.prix}
                    onChange={handleChange}
                    required
                  />
                  {getFieldError('prix') && (
                    <small className="field-error">
                      {getFieldError('prix')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Statut</label>
                  <select
                    name="statut"
                    value={form.statut}
                    onChange={handleChange}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  {getFieldError('statut') && (
                    <small className="field-error">
                      {getFieldError('statut')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="3"
                  />
                  {getFieldError('description') && (
                    <small className="field-error">
                      {getFieldError('description')}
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

export default Formations;
