// src/pages/Blog.jsx
import React, { useEffect, useState, useRef } from 'react';
import { getBlogPosts, getSiteImages, getPodcastSocialsData } from '../api/services';
import { Link } from 'react-router-dom';
import { FaSearch, FaChevronLeft, FaChevronRight, FaChevronDown, FaCheck, FaCalendarAlt, FaPenNib, FaArrowLeft } from 'react-icons/fa';

import Header from '../components/Header';
import Footer from '../components/Footer';

// تغییر ۱: افزایش تعداد کاراکتر پیش‌فرض به ۳۰۰ تا متن کافی برای ۴ خط وجود داشته باشد
const truncateText = (htmlContent, maxLength = 300) => {
    if (!htmlContent) return '';
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlContent;
    const text = tempDiv.textContent || tempDiv.innerText || "";
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
};

// --- Date Select Component ---
const DateSelect = ({ value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const options = [
        { val: 'all', label: 'همه زمان‌ها' },
        { val: 'today', label: 'امروز' },
        { val: 'week', label: 'هفته گذشته' },
        { val: '6months', label: '۶ ماه اخیر' },
    ];

    const currentLabel = options.find(o => o.val === value)?.label || 'همه زمان‌ها';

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
                <span className={`font-body ${value !== 'all' ? 'font-bold text-white' : 'opacity-70'}`}>
                    {currentLabel}
                </span>
                <FaChevronDown className={`text-xs transition-transform duration-300 ${isOpen ? 'rotate-180 text-noir-tea' : 'text-gray-500'}`} />
            </button>

            {isOpen && (
                <div className="absolute top-full mt-2 left-0 w-full bg-noir-surface rounded-xl shadow-xl border border-white/10 py-2 z-50 overflow-hidden backdrop-blur-xl">
                    {options.map((opt) => (
                        <div 
                            key={opt.val}
                            onClick={() => handleSelect(opt.val)}
                            className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-sm hover:bg-white/5 transition-colors ${value === opt.val ? 'text-noir-tea font-bold' : 'text-gray-400'}`}
                        >
                            <span className="font-sans">{opt.label}</span>
                            {value === opt.val && <FaCheck className="text-xs" />}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- Main Blog Component ---
const Blog = () => {
    const [posts, setPosts] = useState([]);
    const [siteImages, setSiteImages] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [retry, setRetry] = useState(0);
    const [socialsData, setSocialsData] = useState(null);

    // Filters
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [dateFilter, setDateFilter] = useState('all');

    useEffect(() => {
        getSiteImages().then(res => setSiteImages(res.data)).catch(console.error);
        getPodcastSocialsData().then(res => setSocialsData(res.data)).catch(console.error);
    },
    []);

    useEffect(() => {
        const controller = new AbortController();
        const fetchPosts = async () => {
            setLoading(true);
            setLoadError(false);
            try {
                const params = {
                    page: page,
                    search: search || undefined,
                    date_range: dateFilter !== 'all' ? dateFilter : undefined, 
                };
                const res = await getBlogPosts(params, controller.signal);
                if (controller.signal.aborted) return;
                
                const data = res.data.results || res.data;
                setPosts(data);
                
                const count = res.data.count || data.length;
                setTotalPages(Math.ceil(count / 20) || 1); 
            } catch {
                if (!controller.signal.aborted) setLoadError(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        const timer = setTimeout(fetchPosts, search.trim() ? 250 : 0);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [page, search, dateFilter, retry]);

    const handleSearch = (e) => {
        setSearch(e.target.value);
        setPage(1);
    };

    const handleDateFilterChange = (value) => {
        setDateFilter(value);
        setPage(1);
    };

    // تابع کمکی برای دریافت نام نویسنده
    // نکته: اینجا post را به عنوان ورودی می‌گیریم چون در حلقه map هستیم
    const getAuthorName = (post) => {
        if (!post.author) return 'ادمین';
        return typeof post.author === 'object' ? post.author.full_name : post.author;
    };

    return (
        <div className="w-full min-h-screen bg-noir-bg text-gray-200 font-body flex flex-col selection:bg-noir-tea selection:text-white" dir="rtl">
            <Header logoUrl={siteImages?.logo} socials={socialsData} />

            {/* --- Page Header --- */}
            <div className="pt-32 pb-8 px-6 text-center relative">
                <h1 className="relative z-10 font-heading font-black text-4xl md:text-5xl lg:text-6xl text-white mb-4 animate-slide-up-smooth">
                    وبلاگ <span className="text-noir-tea">نوشتار</span>
                </h1>
                <p className="relative z-10 text-gray-400 max-w-lg mx-auto text-base md:text-lg font-light leading-relaxed">
                    جایی برای خواندن روایت‌ها، پشت‌صحنه‌ها و ایده‌هایی که در اپیزودها جا نشدند.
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
                            placeholder="جستجو در مقالات..." 
                            value={search}
                            onChange={handleSearch}
                            className="w-full bg-noir-bg/80 border border-white/5 rounded-xl py-3 pr-11 pl-4 text-white placeholder-gray-600 outline-none focus:border-noir-tea/40 focus:ring-1 focus:ring-noir-tea/40 transition-colors duration-300"
                        />
                    </div>

                    {/* Date Filter */}
                    <div className="w-full md:w-auto flex-shrink-0 z-30">
                        <DateSelect 
                            value={dateFilter} 
                            onChange={handleDateFilterChange} 
                        />
                    </div>
                </div>
            </div>

            {/* --- Blog Grid --- */}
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
                ) : posts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {posts.map((post) => (
                            <div 
                                key={post.id} 
                                className="group flex flex-col behar-card p-3 hover:bg-noir-surface/60 hover:border-noir-tea/20 transition-all duration-500 ease-out h-full hover:shadow-2xl hover:shadow-black/50"
                            >
                                {/* Image Area */}
                                <Link 
                                    to={`/blog/${post.slug}`} 
                                    className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-noir-surface block"
                                    style={{ WebkitMaskImage: '-webkit-radial-gradient(white, black)' }}
                                >
                                    <img 
                                        loading="lazy" decoding="async"
                                        src={post.cover_image || post.image} 
                                        alt={post.title} 
                                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 "
                                    />
                                    
                                    {/* Date Badge */}
                                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10 text-[10px] text-white flex items-center gap-2 font-mono">
                                        <FaCalendarAlt size={10} className="text-noir-tea"/>
                                        <span>{new Date(post.published_at).toLocaleDateString('fa-IR')}</span>
                                    </div>
                                </Link>

                                {/* Content Area */}
                                <div className="flex flex-col flex-grow px-1">
                                    <Link to={`/blog/${post.slug}`}>
                                        <h3 
                                            className="font-heading font-bold text-lg text-gray-100 mb-2 line-clamp-1 group-hover:text-noir-tea transition-colors" 
                                            title={post.title}
                                        >
                                            {post.title}
                                        </h3>
                                    </Link>
                                    
                                    {/* تغییر ۲: استفاده از line-clamp-4 برای نمایش ۴ خط */}
                                    <p className="font-body text-xs text-gray-400 leading-relaxed line-clamp-4 mb-4 flex-grow opacity-80 text-justify">
                                        {truncateText(post.content || post.description)}
                                    </p>
                                    
                                    {/* Footer: Author & Link */}
                                    <div className="mt-auto flex items-center justify-between pt-2 border-t border-white/5">
                                        <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                                            <FaPenNib size={9} />
                                            {/* اینجا از تابع getAuthorName استفاده کردیم */}
                                            <span>{getAuthorName(post)}</span>
                                        </div>

                                        <Link 
                                            to={`/blog/${post.slug}`}
                                            className="text-[11px] font-bold text-gray-300 hover:text-noir-tea transition-colors flex items-center gap-1 group/btn"
                                        >
                                            ادامه
                                            <FaArrowLeft size={9} className="group-hover/btn:-translate-x-0.5 transition-transform" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    // Empty State
                    <div className="flex flex-col items-center justify-center py-20 text-gray-600 border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
                        <FaSearch size={32} className="text-gray-600 mb-4 opacity-50" />
                        <h3 className="font-heading text-xl text-gray-300 mb-1">مقاله‌ای یافت نشد</h3>
                        <p className="font-body text-gray-500 text-sm">لطفا فیلترها را تغییر دهید.</p>
                        <button 
                            onClick={() => { setSearch(''); setDateFilter('all'); }} 
                            className="mt-4 text-noir-tea text-sm hover:underline"
                        >
                            مشاهده همه مقالات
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

export default Blog;