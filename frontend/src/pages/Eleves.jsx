
import { useEffect, useMemo, useState } from 'react';
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaUserGraduate
} from 'react-icons/fa';

import {
  getEleves,
  createEleve,
  updateEleve,
  deleteEleve
} from '../services/elevesService';

const emptyForm = {
  nom_complet: '',
  niveau: 'Débutant',
  telephone: '',
  telephone_parent: '',
  status: 'actif'
};

function Eleves() {
  const [eleves, setEleves] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  async function loadEleves() {
    try {
      setLoading(true);
      setError('');

      const response = await getEleves();
      setEleves(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de charger les élèves.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEleves();
  }, []);

  const filteredEleves = useMemo(() => {
    const query = search.toLowerCase().trim();

    return eleves.filter((eleve) =>
      [
        eleve.nom_complet,
        eleve.niveau,
        eleve.telephone,
        eleve.telephone_parent
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [eleves, search]);

  const niveauxExistants = [
  ...new Set(
    eleves
      .map((eleve) => eleve.niveau)
      .filter(Boolean)
  )
];
  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setValidationErrors({});
    setShowModal(true);
  }

  function openEditModal(eleve) {
    setEditingId(eleve.id);
    setForm({
      nom_complet: eleve.nom_complet || '',
      niveau: eleve.niveau || 'Débutant',
      telephone: eleve.telephone || '',
      telephone_parent: eleve.telephone_parent || '',
      status: eleve.status || 'actif'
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
        await updateEleve(editingId, form);
      } else {
        await createEleve(form);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadEleves();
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
    if (!window.confirm('Voulez-vous vraiment supprimer cet élève ?')) {
      return;
    }

    try {
      setError('');
      await deleteEleve(id);
      await loadEleves();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de supprimer cet élève.'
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
          <h2>Gestion des élèves</h2>
          <p>Consultez et gérez les élèves du centre.</p>
        </div>

        <button className="btn-primary" onClick={openAddModal}>
          <FaPlus />
          Ajouter un élève
        </button>
      </div>

      {error && <div className="api-error">{error}</div>}

      <div className="eleves-toolbar">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Rechercher un élève..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="eleves-count">
          {filteredEleves.length} élève(s)
        </span>
      </div>

      <div className="table-container">
        <table className="eleves-table">
          <thead>
            <tr>
              <th>Élève</th>
              <th>Niveau</th>
              <th>Téléphone</th>
              <th>Téléphone parent</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="empty-table">
                  Chargement des élèves...
                </td>
              </tr>
            ) : filteredEleves.length > 0 ? (
              filteredEleves.map((eleve) => (
                <tr key={eleve.id}>
                  <td>
                    <div className="eleve-name">
                      <div className="eleve-avatar">
                        <FaUserGraduate />
                      </div>
                      <strong>{eleve.nom_complet}</strong>
                    </div>
                  </td>

                  <td>{eleve.niveau}</td>
                  <td>{eleve.telephone}</td>
                  <td>{eleve.telephone_parent || '-'}</td>

                  <td>
                    <span className={`status-badge ${
                      eleve.status === 'actif'
                        ? 'status-active'
                        : 'status-inactive'
                    }`}>
                      {eleve.status}
                    </span>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="btn-edit"
                        title="Modifier"
                        onClick={() => openEditModal(eleve)}
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="btn-delete"
                        title="Supprimer"
                        onClick={() => handleDelete(eleve.id)}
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
                  Aucun élève trouvé.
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
                {editingId !== null ? 'Modifier un élève' : 'Ajouter un élève'}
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
                  <label>Niveau</label>

                  <input
                    type="text"
                    name="niveau"
                    list="niveaux-suggestions"
                    value={form.niveau}
                    onChange={handleChange}
                    placeholder="Saisir ou choisir un niveau"
                    required
                  />

                  <datalist id="niveaux-suggestions">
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
                  <label>Téléphone du parent</label>
                  <input
                    name="telephone_parent"
                    value={form.telephone_parent}
                    onChange={handleChange}
                  />
                  {getFieldError('telephone_parent') && (
                    <small className="field-error">
                      {getFieldError('telephone_parent')}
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

export default Eleves;
