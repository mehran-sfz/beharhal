// pages/Episodes.jsx
import React, { useEffect, useState, useRef } from 'react';
import { getEpisodes, getSiteImages, getAvailableSeasons, getPodcastSocialsData } from '../api/services';
import { useAudio } from '../context/AudioContext';
import { FaSearch, FaChevronLeft, FaChevronRight, FaChevronDown, FaCheck, FaPlay, FaPause, FaCalendarAlt, FaHeadphones } from 'react-icons/fa';

import EpisodeCover from '../components/EpisodeCover';
import Header from '../components/Header';
import Footer from '../components/Footer';

// تابع کمکی برای کوتاه کردن متن
const truncateDescription = (htmlContent, maxLength = 120) => {
    if (!htmlContent) return '';
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlContent;
    const text = tempDiv.textContent || tempDiv.innerText || "";
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
};

// --- Season Select Component ---
const SeasonSelect = ({ value, options, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (val) => {
        onChange(val);
        setIsOpen(false);
    };

    return (
        <div className="relative w-full md:w-64" ref={dropdownRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between bg-noir-surface border ${isOpen ? 'border-noir-tea ring-1 ring-noir-tea' : 'border-white/10'} rounded-xl py-3 px-4 text-gray-200 transition-all duration-300 hover:border-noir-tea/50`}
            >
                <span className={`font-body ${value ? 'font-bold text-white' : 'opacity-70'}`}>
                    {value ? `فصل ${value}` : 'همه فصل‌ها'}
                </span>
                <FaChevronDown className={`text-xs transition-transform duration-300 ${isOpen ? 'rotate-180 text-noir-tea' : 'text-gray-500'}`} />
            </button>

            {isOpen && (
                <div className="absolute top-full mt-2 left-0 w-full bg-noir-surface rounded-xl shadow-xl border border-white/10 py-2 z-50 overflow-hidden backdrop-blur-xl">
                    <div 
                        onClick={() => handleSelect('')}
                        className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-sm hover:bg-white/5 transition-colors ${value === '' ? 'text-noir-tea font-bold' : 'text-gray-400'}`}
                    >
                        همه فصل‌ها
                        {value === '' && <FaCheck className="text-xs" />}
                    </div>
                    {options.map((s) => (
                        <div 
                            key={s}
                            onClick={() => handleSelect(s)}
                            className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-sm hover:bg-white/5 transition-colors ${value === s.toString() ? 'text-noir-tea font-bold' : 'text-gray-400'}`}
                        >
                            <span className="font-sans">Season {s}</span>
                            {value === s.toString() && <FaCheck className="text-xs" />}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- Main Page Component ---
const Episodes = () => {
    const [episodes, setEpisodes] = useState([]);
    const [siteImages, setSiteImages] = useState(null);
    const [availableSeasons, setAvailableSeasons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [retry, setRetry] = useState(0);
    const [socialsData, setSocialsData] = useState(null);
    
    // Filters
    const [search, setSearch] = useState('');
    const [season, setSeason] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const { playEpisode, isPlaying, currentEpisode } = useAudio();

    useEffect(() => {
        getSiteImages().then(res => setSiteImages(res.data)).catch(console.error);
        getAvailableSeasons().then(res => setAvailableSeasons(res.data)).catch(console.error);
        getPodcastSocialsData().then(res => setSocialsData(res.data)).catch(console.error);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const fetchEpisodes = async () => {
            setLoading(true);
            setLoadError(false);
            try {
                const params = {
                    page: page,
                    search: search || undefined,
                    season_number: season || undefined
                };
                const res = await getEpisodes(params, controller.signal);
                if (controller.signal.aborted) return;
                setEpisodes(res.data.results);
                setTotalPages(Math.ceil(res.data.count / 20)); 
            } catch {
                if (!controller.signal.aborted) setLoadError(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        const timer = setTimeout(fetchEpisodes, search.trim() ? 250 : 0);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [page, search, season, retry]);

    const handleSearch = (e) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleSeasonChange = (selectedValue) => {
        setSeason(selectedValue);
        setPage(1);
    };

    return (
        <div className="w-full min-h-screen bg-noir-bg text-gray-200 font-body flex flex-col selection:bg-noir-tea selection:text-white" dir="rtl">
            <Header logoUrl={siteImages?.logo} socials={socialsData} />

            {/* --- Page Header (Cleaned up: No yellow bg) --- */}
            <div className="pt-32 pb-8 px-6 text-center relative">
                <h1 className="relative z-10 font-heading font-black text-4xl md:text-5xl lg:text-6xl text-white mb-4 animate-slide-up-smooth">
                    آرشیو <span className="text-noir-tea">اپیزودها</span>
                </h1>
                <p className="relative z-10 text-gray-400 max-w-lg mx-auto text-base md:text-lg font-light leading-relaxed">
                    گنجینه‌ای از تمامی گفتگوها و داستان‌هایی که تا امروز تعریف کردیم.
                </p>
            </div>

            {/* --- Filter Section --- */}
            <div className="px-4 md:px-8 max-w-[1400px] mx-auto w-full mb-10 relative z-20">
                <div className="bg-noir-surface/40 backdrop-blur-md border border-white/5 rounded-2xl p-3 md:p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
                    
                    {/* Search Input */}
                    <div className="relative w-full flex-grow group">
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                            <FaSearch className="text-gray-500 group-focus-within:text-noir-tea transition-colors text-lg" />
                        </div>
                        <input 
                            type="search"
                            aria-label="جستجو"
                            placeholder="جستجو در عنوان یا توضیحات..." 
                            value={search}
                            onChange={handleSearch}
                            className="w-full bg-noir-bg/80 border border-white/5 rounded-xl py-3 pr-11 pl-4 text-white placeholder-gray-600 outline-none focus:border-noir-tea/40 focus:ring-1 focus:ring-noir-tea/40 transition-colors duration-300"
                        />
                    </div>

                    {/* Season Select */}
                    <div className="w-full md:w-auto flex-shrink-0 z-30">
                        <SeasonSelect 
                            value={season} 
                            options={availableSeasons} 
                            onChange={handleSeasonChange} 
                        />
                    </div>
                </div>
            </div>

            {/* --- Episodes Grid --- */}
            <div className="px-4 md:px-8 max-w-[1400px] mx-auto w-full flex-grow pb-20">
                {loadError ? (
                    <div className="behar-card py-12 px-4 text-center" role="status">
                        <p>ارتباط با سرور برقرار نشد.</p>
                        <button type="button" className="mt-4 text-noir-tea underline" onClick={() => setRetry((value) => value + 1)}>تلاش دوباره</button>
                    </div>
                ) : loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                            <div key={n} className="bg-noir-surface/30 rounded-2xl h-80 animate-pulse border border-white/5"></div>
                        ))}
                    </div>
                ) : episodes.length > 0 ? (
                    // Responsive Grid: 1 col (mobile), 2 (tablet), 3 (laptop), 4 (desktop/XL)
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {episodes.map((ep) => (
                            <div 
                                key={ep.id} 
                                className="group flex flex-col behar-card p-3 hover:bg-noir-surface/60 hover:border-noir-tea/20 transition-all duration-500 ease-out h-full hover:shadow-2xl hover:shadow-black/50"
                            >
                                {/* Image Area - Fix for Sharp Corners Bug */}
                                {/* اضافه کردن mask-image برای رفع باگ گوشه‌های تیز در سافاری و کروم */}
                                <div 
                                    className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-noir-surface"
                                    style={{ WebkitMaskImage: '-webkit-radial-gradient(white, black)' }} 
                                >
                                    <EpisodeCover src={ep.cover_image_url} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 " />
                                    
                                    {/* Play Overlay */}
                                    <div 
                                        onClick={() => playEpisode(ep)}
                                        className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer backdrop-blur-[1px]"
                                    >
                                        <div className="w-14 h-14 rounded-full bg-noir-tea text-black flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
                                             {isPlaying && currentEpisode?.id === ep.id ? 
                                                <FaPause size={20} /> : 
                                                <FaPlay size={20} className="ml-1" />
                                             }
                                        </div>
                                    </div>
                                    
                                    {/* Badges */}
                                    <div className="absolute top-2 right-2 flex gap-1">
                                         {(ep.season_number || ep.episode_number) && (
                                            <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10 text-[10px] text-white font-sans font-bold">
                                                {ep.season_number && `S${ep.season_number}`}
                                                {ep.episode_number && `-E${ep.episode_number}`}
                                            </div>
                                         )}
                                    </div>
                                    
                                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10 text-[10px] text-white flex items-center gap-1">
                                        <FaHeadphones size={10} className="text-noir-tea"/>
                                        {ep.duration}
                                    </div>
                                </div>

                                {/* Content Area */}
                                <div className="flex flex-col flex-grow px-1">
                                    <div className="flex items-center gap-2 text-[10px] text-gray-500 mb-2 font-mono">
                                        <FaCalendarAlt size={10}/>
                                        <span>{new Date(ep.published_date).toLocaleDateString('fa-IR')}</span>
                                    </div>
                                    
                                    <h3 
                                        className="font-heading font-bold text-lg text-gray-100 mb-2 line-clamp-1 group-hover:text-noir-tea transition-colors cursor-pointer" 
                                        title={ep.title}
                                    >
                                        {ep.title}
                                    </h3>
                                    
                                    <p className="font-body text-xs text-gray-400 leading-relaxed line-clamp-2 mb-4 flex-grow opacity-80">
                                        {truncateDescription(ep.description, 100)}
                                    </p>
                                    
                                    <button 
                                        onClick={() => playEpisode(ep)}
                                        className="w-full py-2.5 rounded-xl border border-white/10 bg-white/5 text-gray-300 font-medium text-xs hover:bg-noir-tea hover:text-black hover:border-noir-tea transition-all active:scale-95 flex items-center justify-center gap-2"
                                    >
                                        {isPlaying && currentEpisode?.id === ep.id ? "در حال پخش" : "پخش اپیزود"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    // Empty State
                    <div className="flex flex-col items-center justify-center py-20 text-gray-600 border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
                        <FaSearch size={32} className="text-gray-600 mb-4 opacity-50" />
                        <h3 className="font-heading text-xl text-gray-300 mb-1">نتیجه‌ای یافت نشد</h3>
                        <p className="font-body text-gray-500 text-sm">لطفا فیلترها را تغییر دهید.</p>
                        <button 
                            onClick={() => {setSearch(''); setSeason('');}} 
                            className="mt-4 text-noir-tea text-sm hover:underline"
                        >
                            حذف فیلترها
                        </button>
                    </div>
                )}

                {/* --- Pagination --- */}
                {!loadError && totalPages > 1 && (
                    <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mt-10 font-heading">
                        <button 
                            disabled={page === 1}
                            onClick={() => { setPage(p => p - 1); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-noir-surface border border-white/10 text-gray-400 hover:bg-noir-tea hover:text-black hover:border-noir-tea disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm"
                        >
                            <FaChevronRight className="text-xs" /> قبلی
                        </button>
                        
                        <span className="text-white text-sm font-bold px-4 py-2 bg-noir-surface rounded-xl border border-white/5 font-mono">
                            {page} / {totalPages}
                        </span>

                        <button 
                            disabled={page === totalPages}
                            onClick={() => { setPage(p => p + 1); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-noir-surface border border-white/10 text-gray-400 hover:bg-noir-tea hover:text-black hover:border-noir-tea disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm"
                        >
                            بعدی <FaChevronLeft className="text-xs" />
                        </button>
                    </div>
                )}
            </div>

            <Footer socials={socialsData} />
        </div>
    );
};

export default Episodes;