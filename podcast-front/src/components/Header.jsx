// podcast-front/src/components/Header.jsx
import React, { useState, useEffect } from 'react';
import { FaBars, FaTimes, FaSpotify, FaApple } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';

// 1. دریافت prop سوشال
const Header = (props) => {
  const location = useLocation();
  return <SiteHeader key={location.key} {...props} pathname={location.pathname} />;
};

const SiteHeader = ({ logoUrl, socials, pathname }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { name: 'خانه', href: '/' },
    { name: 'اپیزودها', href: '/episodes' },
    { name: 'وبلاگ', href: '/blog' },
    { name: 'درباره ما', href: '/about' },
  ];

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        document.getElementById('mobile-nav-toggle')?.focus();
      }
    };
    const breakpoint = window.matchMedia('(min-width: 768px)');
    const onBreakpoint = (event) => { if (event.matches) setIsOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    breakpoint.addEventListener('change', onBreakpoint);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      breakpoint.removeEventListener('change', onBreakpoint);
    };
  }, [isOpen]);

  const isCurrent = (href) => pathname === href || (href !== '/' && pathname.startsWith(href + '/'));

  return (
    <header className="fixed top-0 left-0 w-full z-50 py-3 sm:py-5 px-3 sm:px-6 transition-all duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="bg-noir-surface/95 border border-white/10 rounded-2xl sm:rounded-full px-3 sm:px-6 py-2 sm:py-3 flex justify-between items-center shadow-2xl shadow-black/20">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 z-50 relative group">
                {logoUrl ? (
                    <img 
                        src={logoUrl} 
                        alt="Podcast Logo" 
                        className="h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-lg" 
                    />
                ) : (
                    <div className="text-xl font-heading font-black text-white tracking-tight">
                        به‌هرحال<span className="text-noir-tea">.</span>
                    </div>
                )}
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
                {navLinks.map((link) => (
                    <Link 
                    key={link.name} 
                    to={link.href}
                    aria-current={isCurrent(link.href) ? 'page' : undefined}
                    className={`relative text-sm font-bold transition-colors duration-300 group py-2
                        ${isCurrent(link.href)
                            ? 'text-white' 
                            : 'text-gray-400 hover:text-white'}
                    `}
                    >
                    {link.name}
                    <span className={`absolute bottom-0 right-0 h-[2px] bg-noir-tea transition-all duration-300 ease-out rounded-full
                        ${isCurrent(link.href) ? 'w-full' : 'w-0 group-hover:w-full'}
                    `}></span>
                    
                    {isCurrent(link.href) && (
                        <span className="absolute inset-0 bg-noir-tea/20 blur-lg -z-10 rounded-full scale-150 opacity-0 group-hover:opacity-50 transition-opacity"></span>
                    )}
                    </Link>
                ))}
            </nav>

            {/* Social / Action (Desktop) */}
            <div className="hidden md:flex items-center gap-5 pl-2 pr-5 mr-2 h-6">
                
                {/* 2. شرط نمایش اسپاتیفای */}
                {socials?.spotify_link && (
                    <a 
                        href={socials.spotify_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-[#1DB954] transition-all transform hover:scale-110 duration-300"
                        title="Spotify"
                    >
                        <FaSpotify size={20} />
                    </a>
                )}

                {/* 3. شرط نمایش اپل پادکست */}
                {socials?.apple_podcasts_link && (
                    <a 
                        href={socials.apple_podcasts_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-white transition-all transform hover:scale-110 duration-300"
                        title="Apple Podcasts"
                    >
                        <FaApple size={20} />
                    </a>
                )}
            </div>

            {/* Mobile Toggle Button */}
            <button 
                className="md:hidden text-white p-2 hover:bg-white/10 rounded-full transition-colors z-50 relative" 
                onClick={() => setIsOpen(!isOpen)}
                id="mobile-nav-toggle"
                type="button"
                aria-label={isOpen ? 'بستن منو' : 'باز کردن منو'}
                aria-expanded={isOpen}
                aria-controls={isOpen ? 'mobile-nav' : undefined}
            >
                {isOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
            </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div id="mobile-nav" className="fixed inset-0 w-full h-[100dvh] overflow-y-auto bg-noir-bg z-40 flex flex-col items-center py-24 md:hidden">

             {logoUrl && (
                 <img src={logoUrl} alt="Logo" className="h-24 w-auto mb-8 opacity-100 drop-shadow-2xl" />
             )}
             
             <nav className="flex flex-col items-center gap-6 w-full">
                {navLinks.map((link) => (
                    <Link 
                        key={link.name} 
                        to={link.href} 
                        onClick={() => setIsOpen(false)} 
                        className={`text-3xl font-heading font-black transition-all duration-300 relative group
                            ${isCurrent(link.href) ? 'text-white' : 'text-gray-500 hover:text-white'}
                        `}
                    >
                        {link.name}
                        {isCurrent(link.href) && (
                            <span className="absolute -bottom-2 right-1/2 translate-x-1/2 w-2 h-2 bg-noir-tea rounded-full shadow-[0_0_10px_#d4a373]"></span>
                        )}
                    </Link>
                ))}
             </nav>

             {/* 4. لینک‌های موبایل */}
             <div className="flex items-center gap-8 mt-12 border-t border-white/5 pt-8 w-1/2 justify-center">
                
                {socials?.spotify_link && (
                    <a 
                        href={socials.spotify_link} 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-500 hover:text-[#1DB954] transition-transform hover:scale-125"
                    >
                        <FaSpotify size={32} />
                    </a>
                )}
                
                {socials?.apple_podcasts_link && (
                    <a 
                        href={socials.apple_podcasts_link} 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-500 hover:text-white transition-transform hover:scale-125"
                    >
                        <FaApple size={32} />
                    </a>
                )}

             </div>
        </div>
      )}
    </header>
  );
};

export default Header;