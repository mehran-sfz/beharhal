// podcast-front/src/components/Header.jsx
import React, { useState, useEffect } from 'react';
import { FaBars, FaTimes, FaSpotify, FaApple } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';

// 1. دریافت prop سوشال
const Header = ({ logoUrl, socials }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'خانه', href: '/' },
    { name: 'اپیزودها', href: '/episodes' },
    { name: 'وبلاگ', href: '/blog' },
    { name: 'درباره ما', href: '/about' },
  ];

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen]);

  return (
    <header className="fixed top-0 left-0 w-full z-50 py-6 px-4 md:px-6 transition-all duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="bg-noir-surface/60 backdrop-blur-xl border border-white/10 rounded-full px-6 py-3 flex justify-between items-center shadow-2xl shadow-black/20">
            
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
                    className={`relative text-sm font-bold transition-colors duration-300 group py-2
                        ${location.pathname === link.href 
                            ? 'text-white' 
                            : 'text-gray-400 hover:text-white'}
                    `}
                    >
                    {link.name}
                    <span className={`absolute bottom-0 right-0 h-[2px] bg-noir-tea transition-all duration-300 ease-out rounded-full
                        ${location.pathname === link.href ? 'w-full' : 'w-0 group-hover:w-full'}
                    `}></span>
                    
                    {location.pathname === link.href && (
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
                aria-label="Toggle Menu"
            >
                {isOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
            </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="fixed inset-0 w-full h-screen bg-noir-bg z-40 flex flex-col items-center justify-center animate-fade-in">
             <button 
                className="absolute top-8 left-8 text-gray-400 hover:text-white transition-colors p-2 border border-white/10 rounded-full"
                onClick={() => setIsOpen(false)}
             >
                 <FaTimes size={24} />
             </button>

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
                            ${location.pathname === link.href ? 'text-white' : 'text-gray-500 hover:text-white'}
                        `}
                    >
                        {link.name}
                        {location.pathname === link.href && (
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