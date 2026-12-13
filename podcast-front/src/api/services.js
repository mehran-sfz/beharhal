// src/api/services.js
import client from './client';

export const getLatestEpisode = () => client.get('api/episodes/latest/');
export const getSummaryEpisodes = () => client.get('api/episodes/summary/');
export const getEpisodes = (params, signal) => client.get('api/episodes/', { params, signal });
export const getSiteImages = (params) => client.get('api/site-images/', { params });
export const getAvailableSeasons = () => client.get('api/episodes/seasons/');
export const getInfoData = () => client.get('api/info/');
export const getPeopleData = () => client.get('api/people/');
export const getHostsData = () => client.get('api/people/', { params: { role: 'میزبان' } });
export const getDonationlinksData = () => client.get('api/donations/');

export const getRecentBlogPosts = () => client.get('api/blog/recent/');
export const getBlogPosts = (params, signal) => client.get('api/blog/', { params, signal });
export const getBlogPostBySlug = (slug, signal) => client.get(`api/blog/${encodeURIComponent(slug)}/`, { signal });

export const submitFeedback = (data) => client.post('api/contact/feedback/', data);


export const getGuestsData = () => client.get('api/guests/');

export const getPodcastSocialsData = () => client.get('api/socials/');