
import api from './api';

export const getSeances = () => api.get('/seances');
export const createSeance = (data) => api.post('/seances', data);
export const updateSeance = (id, data) => api.put(`/seances/${id}`, data);
export const deleteSeance = (id) => api.delete(`/seances/${id}`);
