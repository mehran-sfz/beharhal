import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

export const api = {
  getSiteImages: () => client.get('/site-images/', { params: { fields: 'main_background' } }),
  getLatestEpisode: () => client.get('/episodes/latest/'),
  getSummaryEpisodes: () => client.get('/episodes/summary/'),
  getAllEpisodes: (page = 1) => client.get(`/episodes/?page=${page}`),
};

export default client;