
import api from './api';

export const getEleves = (page = 1) => {
  return api.get(`/eleves?page=${page}`);
};

export const createEleve = (data) => {
  return api.post('/eleves', data);
};

export const updateEleve = (id, data) => {
  return api.put(`/eleves/${id}`, data);
};

export const deleteEleve = (id) => {
  return api.delete(`/eleves/${id}`);
};
