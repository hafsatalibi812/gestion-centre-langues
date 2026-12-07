
import { useEffect, useMemo, useState } from 'react';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaTimes, FaCalendarAlt } from 'react-icons/fa';

import {
  getSeances,
  createSeance,
  updateSeance,
  deleteSeance
} from '../services/seancesService';

import { getGroupes } from '../services/groupesService';
import { getSalles } from '../services/sallesService';
import { getProfesseurs } from '../services/professeursService';

const emptyForm = {
  groupe_id: '',
  salle_id: '',
  professeur_id: '',
  date_seance: '',
  heure_debut: '',
  heure_fin: '',
  description: '',
  statut: 'planifiee'
};

function Seances() {
  const [seances, setSeances] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [salles, setSalles] = useState([]);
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

      const [seancesRes, groupesRes, sallesRes, professeursRes] =
        await Promise.all([
          getSeances(),
          getGroupes(),
          getSalles(),
          getProfesseurs()
        ]);

      setSeances(seancesRes.data.data || []);
      setGroupes(groupesRes.data.data || []);
      setSalles(sallesRes.data.data || []);
      setProfesseurs(professeursRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredSeances = useMemo(() => {
    const query = search.toLowerCase().trim();

    return seances.filter((seance) =>
      [
        seance.groupe?.nom,
        seance.salle?.numero,
        seance.professeur?.nom_complet,
        seance.date_seance,
        seance.description,
        seance.statut
      ]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [seances, search]);

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setValidationErrors({});
    setShowModal(true);
  }

  function openEditModal(seance) {
    setEditingId(seance.id);
    setForm({
      groupe_id: String(seance.groupe_id || ''),
      salle_id: String(seance.salle_id || ''),
      professeur_id: String(seance.professeur_id || ''),
      date_seance: seance.date_seance || '',
      heure_debut: seance.heure_debut?.slice(0, 5) || '',
      heure_fin: seance.heure_fin?.slice(0, 5) || '',
      description: seance.description || '',
      statut: seance.statut || 'planifiee'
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

    if (form.heure_debut && form.heure_fin && form.heure_fin <= form.heure_debut) {
      setValidationErrors({
        heure_fin: ["L'heure de fin doit être après l'heure de début."]
      });
      return;
    }

    try {
      setSaving(true);
      setError('');
      setValidationErrors({});

      const data = { ...form };

      if (editingId !== null) {
        await updateSeance(editingId, data);
      } else {
        await createSeance(data);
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
    if (!window.confirm('Voulez-vous vraiment supprimer cette séance ?')) return;

    try {
      setError('');
      await deleteSeance(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de supprimer cette séance.');
    }
  }

  return (
    <div className="eleves-page">
      <div className="eleves-header">
        <div>
          <h2>Gestion des séances</h2>
          <p>Planifiez et gérez les séances de cours.</p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <FaPlus /> Ajouter une séance
        </button>
      </div>

      {error && <div className="api-error">{error}</div>}

      <div className="eleves-toolbar">
        <div className="search-box">
          <FaSearch />
          <input
            placeholder="Rechercher une séance..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="eleves-count">{filteredSeances.length} séance(s)</span>
      </div>

      <div className="table-container">
        <table className="eleves-table">
          <thead>
            <tr>
              <th>Groupe</th>
              <th>Salle</th>
              <th>Professeur</th>
              <th>Date</th>
              <th>Horaire</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="empty-table">Chargement...</td></tr>
            ) : filteredSeances.length ? (
              filteredSeances.map((seance) => (
                <tr key={seance.id}>
                  <td>{seance.groupe?.nom || '-'}</td>
                  <td>{seance.salle?.numero || '-'}</td>
                  <td>{seance.professeur?.nom_complet || '-'}</td>
                  <td>{seance.date_seance}</td>
                  <td>{seance.heure_debut?.slice(0, 5)} - {seance.heure_fin?.slice(0, 5)}</td>
                  <td><span className="status-badge">{seance.statut}</span></td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-edit" onClick={() => openEditModal(seance)}>
                        <FaEdit />
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(seance.id)}>
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="7" className="empty-table">Aucune séance trouvée.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="eleve-modal">
            <div className="modal-header">
              <h3>{editingId !== null ? 'Modifier une séance' : 'Ajouter une séance'}</h3>
              <button className="modal-close" type="button" onClick={() => setShowModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Groupe</label>
                  <select name="groupe_id" value={form.groupe_id} onChange={handleChange} required>
                    <option value="">Choisir un groupe</option>
                    {groupes.map((groupe) => (
                      <option key={groupe.id} value={groupe.id}>{groupe.nom}</option>
                    ))}
                  </select>
                  {fieldError('groupe_id') && <small className="field-error">{fieldError('groupe_id')}</small>}
                </div>

                <div className="form-group">
                  <label>Salle</label>
                  <select name="salle_id" value={form.salle_id} onChange={handleChange} required>
                    <option value="">Choisir une salle</option>
                    {salles.map((salle) => (
                      <option key={salle.id} value={salle.id}>{salle.numero}</option>
                    ))}
                  </select>
                  {fieldError('salle_id') && <small className="field-error">{fieldError('salle_id')}</small>}
                </div>

                <div className="form-group">
                  <label>Professeur</label>
                  <select name="professeur_id" value={form.professeur_id} onChange={handleChange} required>
                    <option value="">Choisir un professeur</option>
                    {professeurs.map((professeur) => (
                      <option key={professeur.id} value={professeur.id}>{professeur.nom_complet}</option>
                    ))}
                  </select>
                  {fieldError('professeur_id') && <small className="field-error">{fieldError('professeur_id')}</small>}
                </div>

                <div className="form-group">
                  <label>Date de la séance</label>
                  <input type="date" name="date_seance" value={form.date_seance} onChange={handleChange} required />
                  {fieldError('date_seance') && <small className="field-error">{fieldError('date_seance')}</small>}
                </div>

                <div className="form-group">
                  <label>Heure de début</label>
                  <input type="time" name="heure_debut" value={form.heure_debut} onChange={handleChange} required />
                  {fieldError('heure_debut') && <small className="field-error">{fieldError('heure_debut')}</small>}
                </div>

                <div className="form-group">
                  <label>Heure de fin</label>
                  <input type="time" name="heure_fin" value={form.heure_fin} onChange={handleChange} required />
                  {fieldError('heure_fin') && <small className="field-error">{fieldError('heure_fin')}</small>}
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <input name="description" value={form.description} onChange={handleChange} />
                  {fieldError('description') && <small className="field-error">{fieldError('description')}</small>}
                </div>

                <div className="form-group">
                  <label>Statut</label>
                  <input
                    name="statut"
                    list="seance-statuts"
                    value={form.statut}
                    onChange={handleChange}
                    required
                  />
                  <datalist id="seance-statuts">
                    <option value="planifiee" />
                    <option value="effectuee" />
                    <option value="annulee" />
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

export default Seances;
