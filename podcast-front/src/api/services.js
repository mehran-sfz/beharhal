// src/api/services.js
import client from './client';

export const getLatestEpisode = () => client.get('/episodes/latest/');
export const getSummaryEpisodes = () => client.get('/episodes/summary/');
export const getEpisodes = (params) => client.get('/episodes/', { params });
export const getSiteImages = (params) => client.get('/site-images/', { params });
export const getAvailableSeasons = () => client.get('/episodes/seasons/');
export const getInfoData = () => client.get('/info/');
export const getPeopleData = () => client.get('/people/');
export const getHostsData = () => client.get('/people/', { params: { role: 'میزبان' } });
export const getDonationlinksData = () => client.get('/donations/');

export const getRecentBlogPosts = () => client.get('/blog/recent/');
export const getBlogPosts = (params) => client.get('/blog/', { params });
export const getBlogPostBySlug = (slug) => {return client.get(`/blog/${slug}/`); };

export const submitFeedback = (data) => client.post('/contact/feedback/', data);


export const getGuestsData = () => client.get('/guests/');

export const getPodcastSocialsData = () => client.get('/socials/');