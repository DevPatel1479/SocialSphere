export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:5000/api/v1';

export const TOKEN_STORAGE_KEY = 'socialsphere_auth_token';
export const THEME_STORAGE_KEY = 'socialsphere_theme';
export const DEFAULT_PAGE_LIMIT = 10;
