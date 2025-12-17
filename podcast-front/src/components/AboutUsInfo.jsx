// src/components/AboutUsInfo.jsx
import React from 'react';
import { FaInstagram, FaTelegram, FaSpotify } from 'react-icons/fa';
import { SiCastbox } from 'react-icons/si';

const AboutUsInfo = ({ data }) => {
    if (!data) return null;

    const { title, description, main_cover, instagram_link, telegram_link, castbox_link, spotify_link } = data;

    const socialLinks = [
        { icon: <FaSpotify size={20} />, href: spotify_link, color: "hover:text-green-500", label: "Spotify" },
        { icon: <SiCastbox size={18} />, href: castbox_link, color: "hover:text-orange-500", label: "Castbox" },
        { icon: <FaTelegram size={20} />, href: telegram_link, color: "hover:text-blue-400", label: "Telegram" },
        { icon: <FaInstagram size={20} />, href: instagram_link, color: "hover:text-pink-500", label: "Instagram" },
    ].filter(link => link.href);

    return (
        <section className="relative w-full py-24 px-6 bg-noir-bg overflow-hidden">
            {/* Background Decor Elements کامل حذف شدند */}

            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    
                    {/* --- Image Section --- */}
                    <div className="lg:col-span-4 relative order-last lg:order-first flex justify-center lg:justify-start">
                        {/* کانتینر عکس: بدون بوردر، سایز کنترل شده و مربعی */}
                        <div className="relative w-full max-w-sm rounded-[2rem] overflow-hidden bg-noir-surface shadow-2xl">
                            <div className="aspect-square w-full relative">
                                <img 
                                    src={main_cover} 
                                    alt={title} 
                                    className="w-full h-full object-cover" 
                                />
                                
                                {/* استایل گرادیان دقیقاً طبق درخواست:
                                    - هاور حذف شده (همیشه نمایان است)
                                    - گرادیان: from-black/90 via-black/20
                                    - پدینگ: p-6
                                */}
                                <div className="absolute inset-0 flex items-end justify-center p-6 bg-gradient-to-t from-black/100 via-black/40 to-transparent">
                                    <div className="text-center">
                                        <h3 className="text-white font-black text-xl mb-1 tracking-tighter">{title}</h3>
                                        <p className="text-gray-300 text-[10px] font-medium tracking-widest opacity-80 uppercase">
                                            زندگی ادامه داره...
                                        </p>
                                    </div>
                                </div>
                                
                            </div>
                        </div>
                    </div>

                    {/* --- Content Section --- */}
                    <div className="lg:col-span-8 lg:pr-12 space-y-8 text-right">
                        
                        <div className="space-y-4">
                            <span className="inline-block px-3 py-1 rounded-full bg-noir-tea/10 text-noir-tea text-xs font-bold tracking-wider border border-noir-tea/20">
                                درباره پادکست
                            </span>
                            <h2 className="font-heading font-black text-4xl md:text-5xl text-white leading-tight">
                                کارشناسانِ ارشدِ<br/>
                                <span className="text-gray-500">معمولی بودن</span>
                            </h2>
                        </div>

                        {/* Description */}
                        <div 
                            className="prose prose-invert prose-lg text-gray-400 leading-relaxed font-body max-w-none
                            prose-strong:text-white prose-a:text-noir-tea prose-a:no-underline hover:prose-a:underline"
                            dangerouslySetInnerHTML={{ __html: description }}
                        ></div>

                        {/* Social Links */}
                        <div className="pt-6 border-t border-white/5">
                            <p className="text-sm text-gray-500 mb-4 font-bold">ما را دنبال کنید در:</p>
                            <div className="flex flex-wrap gap-4">
                                {socialLinks.map((social, index) => (
                                    <a
                                        key={index}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`flex items-center gap-3 px-5 py-3 rounded-xl bg-noir-surface border border-white/5 text-gray-300 transition-all duration-300 hover:scale-105 hover:bg-white/5 group ${social.color}`}
                                    >
                                        <span className="transition-colors duration-300">{social.icon}</span>
                                        <span className="font-medium text-sm">{social.label}</span>
                                    </a>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutUsInfo;