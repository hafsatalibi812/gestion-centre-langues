
import { useEffect, useMemo, useState } from 'react';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaTimes, FaClipboardList } from 'react-icons/fa';

import {
  getInscriptions,
  createInscription,
  updateInscription,
  deleteInscription
} from '../services/inscriptionsService';

import { getEleves } from '../services/elevesService';
import { getGroupes } from '../services/groupesService';

const emptyForm = {
  eleve_id: '',
  groupe_id: '',
  date_inscription: '',
  statut: 'active'
};

function Inscriptions() {
  const [inscriptions, setInscriptions] = useState([]);
  const [eleves, setEleves] = useState([]);
  const [groupes, setGroupes] = useState([]);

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

      const [inscriptionsRes, elevesRes, groupesRes] = await Promise.all([
        getInscriptions(),
        getEleves(),
        getGroupes()
      ]);

      setInscriptions(inscriptionsRes.data.data || []);
      setEleves(elevesRes.data.data || []);
      setGroupes(groupesRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredInscriptions = useMemo(() => {
    const query = search.toLowerCase().trim();

    return inscriptions.filter((inscription) =>
      [
        inscription.eleve?.nom_complet,
        inscription.groupe?.nom,
        inscription.date_inscription,
        inscription.statut
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [inscriptions, search]);

  function openAddModal() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      date_inscription: new Date().toISOString().slice(0, 10)
    });
    setValidationErrors({});
    setShowModal(true);
  }

  function openEditModal(inscription) {
    setEditingId(inscription.id);
    setForm({
      eleve_id: String(inscription.eleve_id || ''),
      groupe_id: String(inscription.groupe_id || ''),
      date_inscription: inscription.date_inscription || '',
      statut: inscription.statut || 'active'
    });
    setValidationErrors({});
    setShowModal(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function fieldError(field) {
    return validationErrors[field]?.[0];
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setValidationErrors({});

      const data = {
        ...form,
        eleve_id: Number(form.eleve_id),
        groupe_id: Number(form.groupe_id)
      };

      if (editingId !== null) {
        await updateInscription(editingId, data);
      } else {
        await createInscription(data);
      }

      setShowModal(false);
      await loadData();
    } catch (err) {
      if (err.response?.status === 422) {
        setValidationErrors(err.response.data.errors || {});
      } else {
        setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Voulez-vous vraiment supprimer cette inscription ?')) return;

    try {
      setError('');
      await deleteInscription(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de supprimer cette inscription.');
    }
  }

  return (
    <div className="eleves-page">
      <div className="eleves-header">
        <div>
          <h2>Gestion des inscriptions</h2>
          <p>Gérez les inscriptions des élèves aux groupes.</p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <FaPlus /> Ajouter une inscription
        </button>
      </div>

      {error && <div className="api-error">{error}</div>}

      <div className="eleves-toolbar">
        <div className="search-box">
          <FaSearch />
          <input
            placeholder="Rechercher une inscription..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="eleves-count">{filteredInscriptions.length} inscription(s)</span>
      </div>

      <div className="table-container">
        <table className="eleves-table">
          <thead>
            <tr>
              <th>Élève</th>
              <th>Groupe</th>
              <th>Date d'inscription</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="empty-table">Chargement...</td></tr>
            ) : filteredInscriptions.length ? (
              filteredInscriptions.map((inscription) => (
                <tr key={inscription.id}>
                  <td>
                    <div className="eleve-name">
                      <div className="eleve-avatar"><FaClipboardList /></div>
                      <strong>{inscription.eleve?.nom_complet || '-'}</strong>
                    </div>
                  </td>
                  <td>{inscription.groupe?.nom || '-'}</td>
                  <td>{inscription.date_inscription}</td>
                  <td><span className="status-badge">{inscription.statut}</span></td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-edit" onClick={() => openEditModal(inscription)}>
                        <FaEdit />
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(inscription.id)}>
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="empty-table">Aucune inscription trouvée.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="eleve-modal">
            <div className="modal-header">
              <h3>{editingId !== null ? 'Modifier une inscription' : 'Ajouter une inscription'}</h3>
              <button className="modal-close" type="button" onClick={() => setShowModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Élève</label>
                  <select name="eleve_id" value={form.eleve_id} onChange={handleChange} required>
                    <option value="">Choisir un élève</option>
                    {eleves.map((eleve) => (
                      <option key={eleve.id} value={eleve.id}>
                        {eleve.nom_complet}
                      </option>
                    ))}
                  </select>
                  {fieldError('eleve_id') && <small className="field-error">{fieldError('eleve_id')}</small>}
                </div>

                <div className="form-group">
                  <label>Groupe</label>
                  <select name="groupe_id" value={form.groupe_id} onChange={handleChange} required>
                    <option value="">Choisir un groupe</option>
                    {groupes.map((groupe) => (
                      <option key={groupe.id} value={groupe.id}>
                        {groupe.nom}
                      </option>
                    ))}
                  </select>
                  {fieldError('groupe_id') && <small className="field-error">{fieldError('groupe_id')}</small>}
                </div>

                <div className="form-group">
                  <label>Date d'inscription</label>
                  <input type="date" name="date_inscription" value={form.date_inscription} onChange={handleChange} required />
                  {fieldError('date_inscription') && <small className="field-error">{fieldError('date_inscription')}</small>}
                </div>

                <div className="form-group">
                  <label>Statut</label>
                  <input
                    name="statut"
                    list="inscription-statuts"
                    value={form.statut}
                    onChange={handleChange}
                    required
                  />
                  <datalist id="inscription-statuts">
                    <option value="active" />
                  </datalist>
                  {fieldError('statut') && <small className="field-error">{fieldError('statut')}</small>}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Enregistrement...' : editingId !== null ? 'Enregistrer' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inscriptions;
