import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:8000/api';

const client = axios.create({
  baseURL: BASE_URL,
});

export const api = {
  // گرفتن عکس‌های سایت (بک‌گراند و...)
  getSiteImages: () => client.get('/site-images/', { params: { fields: 'main_background' } }),
  
  // 1. گرفتن جدیدترین اپیزود (تکی)
  getLatestEpisode: () => client.get('/episodes/latest/'),

  // 2. گرفتن لیست خلاصه (۶ تای آخر)
  getSummaryEpisodes: () => client.get('/episodes/summary/'),

  // لیست کامل (برای صفحه آرشیو)
  getAllEpisodes: (page = 1) => client.get(`/episodes/?page=${page}`),
};

export default client;