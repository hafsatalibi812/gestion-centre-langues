
import api from './api';

export const getSalles = () => api.get('/salles');
export const createSalle = (data) => api.post('/salles', data);
export const updateSalle = (id, data) => api.put(`/salles/${id}`, data);
export const deleteSalle = (id) => api.delete(`/salles/${id}`);
