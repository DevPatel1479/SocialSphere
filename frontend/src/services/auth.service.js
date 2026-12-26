import { httpRequest } from './httpClient.js';

export const authService = {
  signup: (payload) =>
    httpRequest('/auth/signup', { method: 'POST', body: payload }),

  login: (payload) =>
    httpRequest('/auth/login', { method: 'POST', body: payload }),

  me: () =>
    httpRequest('/auth/me', { method: 'GET' }),
};
