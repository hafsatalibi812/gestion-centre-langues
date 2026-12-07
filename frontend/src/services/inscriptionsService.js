
import api from './api';

export const getInscriptions = () => api.get('/inscriptions');
export const createInscription = (data) => api.post('/inscriptions', data);
export const updateInscription = (id, data) => api.put(`/inscriptions/${id}`, data);
export const deleteInscription = (id) => api.delete(`/inscriptions/${id}`);
