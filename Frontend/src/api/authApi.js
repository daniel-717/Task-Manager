// src/api/authApi.js
import API from './axios';

export const registerRequest = (payload) => API.post('/api/auth/register', payload);
export const loginRequest = (payload) => API.post('/api/auth/login', payload);
export const logoutRequest = () => API.post('/api/auth/logout');