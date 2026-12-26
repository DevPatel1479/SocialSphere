import { httpRequest } from './httpClient.js';

export const postService = {
  getFeed: (params, signal) =>
    httpRequest('/posts', { method: 'GET', params, signal }),

  getPostById: (postId) =>
    httpRequest(`/posts/${postId}`, { method: 'GET' }),

  createPost: ({ text = '', imageFile = null }) => {
    const formData = new FormData();
    if (text) formData.append('text', text);
    if (imageFile) formData.append('image', imageFile);
    return httpRequest('/posts', { method: 'POST', body: formData });
  },

  toggleLike: (postId) =>
    httpRequest(`/posts/${postId}/like`, { method: 'POST' }),

  addComment: (postId, text) =>
    httpRequest(`/posts/${postId}/comments`, { method: 'POST', body: { text } }),

  deletePost: (postId) =>
    httpRequest(`/posts/${postId}`, { method: 'DELETE' }),
};
