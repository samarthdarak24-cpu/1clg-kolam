import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Analysis
export const runAnalysis = (formData) => API.post('/analysis/run', formData);
export const getAnalysisHistory = () => API.get('/analysis/history');
export const getAnalysisStats = () => API.get('/analysis/stats');

// Patterns
export const getPatterns = (params) => API.get('/patterns', { params });
export const getPatternById = (id) => API.get(`/patterns/${id}`);
export const createPattern = (data) => API.post('/patterns', data);
export const updatePattern = (id, data) => API.put(`/patterns/${id}`, data);
export const deletePattern = (id) => API.delete(`/patterns/${id}`);
export const likePattern = (id) => API.post(`/patterns/${id}/like`);
export const getCategories = () => API.get('/patterns/categories/list');

// Drawings
export const getDrawings = (params) => API.get('/drawings', { params });
export const getDrawingById = (id) => API.get(`/drawings/${id}`);
export const saveDrawing = (data) => API.post('/drawings', data);
export const updateDrawing = (id, data) => API.put(`/drawings/${id}`, data);
export const deleteDrawing = (id) => API.delete(`/drawings/${id}`);

// Generator
export const generatePattern = (data) => API.post('/generator/generate', data);
export const getSuggestedPrompts = () => API.get('/generator/prompts');

// Gallery
export const getGallery = (params) => API.get('/gallery', { params });
export const shareToGallery = (id, type) => API.post(`/gallery/share/${id}`, { type });

// Export
export const exportPattern = (id, format) => API.post(`/export/pattern/${id}`, { format });
export const getAnomalies = () => API.get('/export/anomalies');

export default API;
