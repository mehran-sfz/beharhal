// podcast-front/src/components/Footer.jsx
import React from 'react';
import { FaInstagram, FaTwitter } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="relative bg-noir-bg pt-20 pb-10 px-6 border-t border-white/5 mt-auto overflow-hidden">
      
      {/* Glow Effect in Footer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-noir-tea to-transparent opacity-50 blur-sm"></div>

      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        
        <div className="text-center md:text-right">
            <h3 className="text-2xl font-heading font-bold text-white mb-2">به هر حال ادامه داره...</h3>
            <p className="text-noir-muted text-sm max-w-xs">پادکستی برای روزهای سخت و چای‌های سرد شده.</p>
        </div>

        <div className="flex gap-6">
            <a href="#" className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-white hover:bg-noir-tea hover:border-noir-tea transition-all">
                <FaInstagram />
            </a>
            <a href="#" className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-white hover:bg-noir-tea hover:border-noir-tea transition-all">
                <FaTwitter />
            </a>
        </div>
      </div>
      
      <div className="text-center mt-12 text-xs text-white/20 font-mono">
        © 2025 Be Har Hal Podcast.
      </div>
    </footer>
  );
};

export default Footer;