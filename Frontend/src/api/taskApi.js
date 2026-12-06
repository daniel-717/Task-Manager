// src/api/taskApi.js
import API from './axios';

export const getTasksRequest = (page = 0, size = 10) =>
  API.get('/api/tasks', { params: { page, size } });

export const getTaskByIdRequest = (id) => API.get(`/api/tasks/${id}`);

export const createTaskRequest = (payload) => API.post('/api/tasks', payload);

export const updateTaskRequest = (id, payload) => API.put(`/api/tasks/${id}`, payload);

export const deleteTaskRequest = (id) => API.delete(`/api/tasks/${id}`);