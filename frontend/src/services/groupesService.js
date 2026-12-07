import api from './api';

export const getGroupes = () => api.get('/groupes');

export const createGroupe = (data) =>
  api.post('/groupes', data);

export const updateGroupe = (id, data) =>
  api.put(`/groupes/${id}`, data);

export const deleteGroupe = (id) =>
  api.delete(`/groupes/${id}`);