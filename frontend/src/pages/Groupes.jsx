
import { useEffect, useMemo, useState } from 'react';
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaTrash,
  FaTimes,
  FaUsers
} from 'react-icons/fa';

import {
  getGroupes,
  createGroupe,
  updateGroupe,
  deleteGroupe
} from '../services/groupesService';

import { getFormations } from '../services/formationsService';
import { getProfesseurs } from '../services/professeursService';

const emptyForm = {
  nom: '',
  formation_id: '',
  professeur_id: '',
  capacite: '',
  date_debut: '',
  date_fin: '',
  statut: 'actif'
};

function Groupes() {
  const [groupes, setGroupes] = useState([]);
  const [formations, setFormations] = useState([]);
  const [professeurs, setProfesseurs] = useState([]);

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  async function loadData() {
    try {
      setLoading(true);
      setError('');

      const [groupesResponse, formationsResponse, professeursResponse] =
        await Promise.all([
          getGroupes(),
          getFormations(),
          getProfesseurs()
        ]);

      setGroupes(groupesResponse.data.data || []);
      setFormations(formationsResponse.data.data || []);
      setProfesseurs(professeursResponse.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de charger les données.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredGroupes = useMemo(() => {
    const query = search.toLowerCase().trim();

    return groupes.filter((groupe) =>
      [
        groupe.nom,
        groupe.formation?.nom,
        groupe.professeur?.nom_complet,
        groupe.statut
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [groupes, search]);

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setValidationErrors({});
    setShowModal(true);
  }

  function openEditModal(groupe) {
    setEditingId(groupe.id);

    setForm({
      nom: groupe.nom || '',
      formation_id: String(groupe.formation_id || ''),
      professeur_id: String(groupe.professeur_id || ''),
      capacite: groupe.capacite || '',
      date_debut: groupe.date_debut || '',
      date_fin: groupe.date_fin || '',
      statut: groupe.statut || 'actif'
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

    if (
      form.date_debut &&
      form.date_fin &&
      form.date_fin < form.date_debut
    ) {
      setValidationErrors({
        date_fin: ['La date de fin doit être après la date de début.']
      });
      return;
    }

    try {
      setSaving(true);
      setError('');
      setValidationErrors({});

      const data = {
        ...form,
        formation_id: Number(form.formation_id),
        professeur_id: Number(form.professeur_id),
        capacite: Number(form.capacite)
      };

      if (editingId !== null) {
        await updateGroupe(editingId, data);
      } else {
        await createGroupe(data);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadData();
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
    if (!window.confirm('Voulez-vous vraiment supprimer ce groupe ?')) {
      return;
    }

    try {
      setError('');
      await deleteGroupe(id);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de supprimer ce groupe.'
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
          <h2>Gestion des groupes</h2>
          <p>Consultez et gérez les groupes du centre.</p>
        </div>

        <button className="btn-primary" onClick={openAddModal}>
          <FaPlus />
          Ajouter un groupe
        </button>
      </div>

      {error && <div className="api-error">{error}</div>}

      <div className="eleves-toolbar">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Rechercher un groupe..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="eleves-count">
          {filteredGroupes.length} groupe(s)
        </span>
      </div>

      <div className="table-container">
        <table className="eleves-table">
          <thead>
            <tr>
              <th>Groupe</th>
              <th>Formation</th>
              <th>Professeur</th>
              <th>Capacité</th>
              <th>Période</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="empty-table">
                  Chargement des groupes...
                </td>
              </tr>
            ) : filteredGroupes.length > 0 ? (
              filteredGroupes.map((groupe) => (
                <tr key={groupe.id}>
                  <td>
                    <div className="eleve-name">
                      <div className="eleve-avatar">
                        <FaUsers />
                      </div>
                      <strong>{groupe.nom}</strong>
                    </div>
                  </td>

                  <td>{groupe.formation?.nom || '-'}</td>

                  <td>{groupe.professeur?.nom_complet || '-'}</td>

                  <td>{groupe.capacite} places</td>

                  <td>
                    {groupe.date_debut || '-'}
                    <br />
                    <small>au {groupe.date_fin || '-'}</small>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        groupe.statut === 'actif'
                          ? 'status-active'
                          : 'status-inactive'
                      }`}
                    >
                      {groupe.statut}
                    </span>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="btn-edit"
                        title="Modifier"
                        onClick={() => openEditModal(groupe)}
                      >
                        <FaEdit />
                      </button>

                      <button
                        className="btn-delete"
                        title="Supprimer"
                        onClick={() => handleDelete(groupe.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-table">
                  Aucun groupe trouvé.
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
                  ? 'Modifier un groupe'
                  : 'Ajouter un groupe'}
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
                  <label>Nom du groupe</label>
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
                  <label>Formation</label>
                  <select
                    name="formation_id"
                    value={form.formation_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choisir une formation</option>
                    {formations.map((formation) => (
                      <option key={formation.id} value={formation.id}>
                        {formation.nom} - {formation.niveau}
                      </option>
                    ))}
                  </select>
                  {getFieldError('formation_id') && (
                    <small className="field-error">
                      {getFieldError('formation_id')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Professeur</label>
                  <select
                    name="professeur_id"
                    value={form.professeur_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choisir un professeur</option>
                    {professeurs.map((professeur) => (
                      <option key={professeur.id} value={professeur.id}>
                        {professeur.nom_complet}
                      </option>
                    ))}
                  </select>
                  {getFieldError('professeur_id') && (
                    <small className="field-error">
                      {getFieldError('professeur_id')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Capacité</label>
                  <input
                    type="number"
                    name="capacite"
                    min="1"
                    value={form.capacite}
                    onChange={handleChange}
                    required
                  />
                  {getFieldError('capacite') && (
                    <small className="field-error">
                      {getFieldError('capacite')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Date de début</label>
                  <input
                    type="date"
                    name="date_debut"
                    value={form.date_debut}
                    onChange={handleChange}
                    required
                  />
                  {getFieldError('date_debut') && (
                    <small className="field-error">
                      {getFieldError('date_debut')}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Date de fin</label>
                  <input
                    type="date"
                    name="date_fin"
                    min={form.date_debut || undefined}
                    value={form.date_fin}
                    onChange={handleChange}
                    required
                  />
                  {getFieldError('date_fin') && (
                    <small className="field-error">
                      {getFieldError('date_fin')}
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
                    <option value="actif">Actif</option>
                    <option value="inactif">Inactif</option>
                  </select>
                  {getFieldError('statut') && (
                    <small className="field-error">
                      {getFieldError('statut')}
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

export default Groupes;
