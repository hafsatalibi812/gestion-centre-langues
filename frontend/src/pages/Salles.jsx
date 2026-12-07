
import { useEffect, useMemo, useState } from 'react';
import { FaPlus, FaSearch, FaEdit, FaTrash, FaTimes, FaDoorOpen } from 'react-icons/fa';
import {
  getSalles,
  createSalle,
  updateSalle,
  deleteSalle
} from '../services/sallesService';

const emptyForm = {
  numero: '',
  capacite: '',
  description: '',
  statut: 'disponible'
};

function Salles() {
  const [salles, setSalles] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  async function loadSalles() {
    try {
      setLoading(true);
      setError('');
      const response = await getSalles();
      setSalles(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger les salles.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSalles();
  }, []);

  const filteredSalles = useMemo(() => {
    const query = search.toLowerCase().trim();

    return salles.filter((salle) =>
      [salle.numero, salle.description, salle.statut]
        .join(' ')
        .toLowerCase()
        .includes(query)
    );
  }, [salles, search]);

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setValidationErrors({});
    setShowModal(true);
  }

  function openEditModal(salle) {
    setEditingId(salle.id);
    setForm({
      numero: salle.numero || '',
      capacite: salle.capacite || '',
      description: salle.description || '',
      statut: salle.statut || 'disponible'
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
        capacite: Number(form.capacite)
      };

      if (editingId !== null) {
        await updateSalle(editingId, data);
      } else {
        await createSalle(data);
      }

      setShowModal(false);
      await loadSalles();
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
    if (!window.confirm('Voulez-vous vraiment supprimer cette salle ?')) return;

    try {
      setError('');
      await deleteSalle(id);
      await loadSalles();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de supprimer cette salle.');
    }
  }

  return (
    <div className="eleves-page">
      <div className="eleves-header">
        <div>
          <h2>Gestion des salles</h2>
          <p>Consultez et gérez les salles du centre.</p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <FaPlus /> Ajouter une salle
        </button>
      </div>

      {error && <div className="api-error">{error}</div>}

      <div className="eleves-toolbar">
        <div className="search-box">
          <FaSearch />
          <input
            placeholder="Rechercher une salle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="eleves-count">{filteredSalles.length} salle(s)</span>
      </div>

      <div className="table-container">
        <table className="eleves-table">
          <thead>
            <tr>
              <th>Salle</th>
              <th>Capacité</th>
              <th>Description</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="empty-table">Chargement...</td></tr>
            ) : filteredSalles.length ? (
              filteredSalles.map((salle) => (
                <tr key={salle.id}>
                  <td>
                    <div className="eleve-name">
                      <div className="eleve-avatar"><FaDoorOpen /></div>
                      <strong>{salle.numero}</strong>
                    </div>
                  </td>
                  <td>{salle.capacite} places</td>
                  <td>{salle.description || '-'}</td>
                  <td>
                    <span className="status-badge">
                      {salle.statut}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-edit" onClick={() => openEditModal(salle)}>
                        <FaEdit />
                      </button>
                      <button className="btn-delete" onClick={() => handleDelete(salle.id)}>
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="empty-table">Aucune salle trouvée.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="eleve-modal">
            <div className="modal-header">
              <h3>{editingId !== null ? 'Modifier une salle' : 'Ajouter une salle'}</h3>
              <button className="modal-close" type="button" onClick={() => setShowModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Numéro de salle</label>
                  <input name="numero" value={form.numero} onChange={handleChange} required />
                  {fieldError('numero') && <small className="field-error">{fieldError('numero')}</small>}
                </div>

                <div className="form-group">
                  <label>Capacité</label>
                  <input type="number" min="1" name="capacite" value={form.capacite} onChange={handleChange} required />
                  {fieldError('capacite') && <small className="field-error">{fieldError('capacite')}</small>}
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
                    list="salle-statuts"
                    value={form.statut}
                    onChange={handleChange}
                    required
                  />
                  <datalist id="salle-statuts">
                    <option value="disponible" />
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

export default Salles;
