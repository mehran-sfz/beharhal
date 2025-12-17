// src/components/EpisodesSummaryList.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FaPlay, FaPause, FaArrowLeft, FaHeadphones, FaCalendarAlt, FaSpotify } from 'react-icons/fa';
import { useAudio } from '../context/AudioContext';

const EpisodesSummaryList = ({ episodes }) => {
    const { playEpisode, isPlaying, currentEpisode } = useAudio();

    const truncateDescription = (htmlContent, maxLength = 200) => {
        if (!htmlContent) return '';
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = htmlContent;
        const text = tempDiv.textContent || tempDiv.innerText || "";
        
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    };

    if (!episodes || episodes.length === 0) return null;

    return (
        <section className="relative bg-noir-bg py-12 px-4 sm:py-24 sm:px-6">
            <div className="max-w-4xl mx-auto">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
                    <div>
                        <h2 className="font-heading font-black text-3xl sm:text-4xl text-white mb-2">
                            آرشیو <span className="text-noir-tea">اپیزودها</span>
                        </h2>
                        <p className="text-gray-500 text-xs sm:text-sm">لیست اپیزود های منتشر شده اخیر</p>
                    </div>
                    
                    <Link to="/episodes" className="self-start sm:self-auto group flex items-center gap-2 px-4 py-1.5 sm:px-5 sm:py-2 rounded-full border border-white/10 bg-white/5 text-xs sm:text-sm text-gray-300 hover:bg-noir-tea hover:text-black hover:border-noir-tea transition-colors duration-300">
                        <span className="font-medium">مشاهده همه</span>
                        <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" size={12} />
                    </Link>
                </div>

                {/* Cards List */}
                <div className="flex flex-col gap-4">
                    {episodes.map((ep) => {
                        const isCurrent = isPlaying && currentEpisode?.id === ep.id;

                        return (
                            <div 
                                key={ep.id} 
                                className="group relative bg-noir-surface/40 border border-white/5 rounded-2xl p-3 sm:p-4 flex flex-row items-stretch gap-3 sm:gap-5 hover:bg-white/[0.03] hover:border-noir-tea/40 transition-colors duration-300 transform-gpu will-change-transform"
                            >
                                {/* Image Section + Overlay Button */}
                                <div className="w-24 sm:w-28 flex-shrink-0 flex flex-col justify-start">
                                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-noir-surface relative shadow-lg border border-white/5 group-image-container">
                                        <img src={ep.cover_image_url} alt={ep.title} className="w-full h-full object-cover" />
                                        
                                        {/* Play Button Overlay (Fixed on Mobile / Hover on Desktop) */}
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation(); // جلوگیری از کلیک روی لینک‌های احتمالی زیرین
                                                playEpisode(ep);
                                            }}
                                            className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 sm:bg-black/40 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300 cursor-pointer"
                                        >
                                            {/* Circle Icon */}
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 active:scale-90 ${isCurrent ? 'bg-noir-tea text-black border-2 border-noir-tea' : 'bg-noir-tea/90 text-black backdrop-blur-sm'}`}>
                                                {isCurrent ? <FaPause size={14} /> : <FaPlay size={14} className="ml-0.5"/>}
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="flex-grow min-w-0 flex flex-col justify-center py-0.5 relative">
                                    {/* Meta Data & Spotify Icon Row */}
                                    <div className="flex justify-between items-start mb-1.5">
                                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-noir-muted font-mono opacity-80">
                                            <span className="flex items-center gap-1"><FaCalendarAlt size={10}/> {new Date(ep.published_date).toLocaleDateString('fa-IR')}</span>
                                            <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                                            <span className="flex items-center gap-1"><FaHeadphones size={10}/> {ep.duration}</span>
                                        </div>

                                        {/* Spotify Icon for Mobile (Visible only on sm and below) */}
                                        {ep.spotify_url && (
                                            <a 
                                                href={ep.spotify_url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="sm:hidden text-green-500 hover:text-green-400 transition-colors pl-1"
                                                title="Listen on Spotify"
                                            >
                                                <FaSpotify size={16} />
                                            </a>
                                        )}
                                    </div>

                                    {/* Season/Episode Tag (If exists) */}
                                    {(ep.season_number || ep.episode_number) && (
                                        <div className="flex mb-1">
                                             <div className="font-sans text-noir-tea font-bold tracking-wide bg-noir-tea/10 px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] inline-block">
                                                {ep.season_number && `S${ep.season_number}`} 
                                                {ep.season_number && ep.episode_number && ' | '}
                                                {ep.episode_number && `EP${ep.episode_number}`}
                                            </div>
                                        </div>
                                    )}

                                    {/* Title */}
                                    <h3 className="text-sm sm:text-lg font-bold text-gray-200 group-hover:text-white transition-colors mb-1.5 leading-snug">
                                        <Link to={`/episode/${ep.id}`} className="hover:underline decoration-noir-tea/50 underline-offset-4 decoration-2 line-clamp-2 sm:line-clamp-1">
                                            {ep.title}
                                        </Link>
                                    </h3>
                                    
                                    {/* Description */}
                                    <p className="text-[11px] sm:text-sm text-gray-500 leading-relaxed opacity-80 line-clamp-2 h-[32px] sm:h-[40px] overflow-hidden">
                                        {truncateDescription(ep.description, 200)}
                                    </p>
                                </div>

                                {/* Desktop Actions Column (Hidden on Mobile) */}
                                <div className="hidden sm:flex flex-col gap-3 flex-shrink-0 pl-2 justify-center">
                                    <button 
                                        onClick={() => playEpisode(ep)}
                                        className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all duration-300 shadow-lg ${isCurrent ? 'bg-noir-tea text-black border-noir-tea' : 'border-white/10 text-gray-400 bg-white/5 group-hover:bg-noir-tea group-hover:text-black group-hover:border-noir-tea'}`}
                                    >
                                        {isCurrent ? <FaPause size={14} /> : <FaPlay size={14} className="ml-1"/>}
                                    </button>

                                    {ep.spotify_url && (
                                        <a 
                                            href={ep.spotify_url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="w-12 h-12 rounded-full border border-green-500/20 flex items-center justify-center text-green-500 bg-green-500/5 hover:bg-green-500 hover:text-black hover:border-green-500 transition-all duration-300"
                                        >
                                            <FaSpotify size={18} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default EpisodesSummaryList;