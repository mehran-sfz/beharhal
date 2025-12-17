// src/components/PeopleList.jsx
import React from 'react';
import { FaInstagram, FaLinkedin, FaGlobe } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

const PeopleList = ({ people }) => {
    if (!people || people.length === 0) return null;

    return (
        <section className="w-full py-16 px-6 bg-noir-bg">
            <div className="max-w-4xl mx-auto">
                
                {/* --- Section Header --- */}
                <div className="text-center mb-16 space-y-3">
                    <span className="inline-block px-3 py-1 rounded-full bg-noir-tea/10 text-noir-tea text-xs font-bold tracking-wider border border-noir-tea/20">
                        تیم ما
                    </span>
                    <h2 className="font-heading font-black text-3xl md:text-5xl text-white">
                        خالقینِ <span className="text-gray-500">روایت‌ها</span>
                    </h2>
                </div>

                {/* --- List Layout --- */}
                <div className="flex flex-col gap-16">
                    {people.map((person) => {
                        return (
                            <div 
                                key={person.id} 
                                className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-8"
                            >
                                {/* --- Image Section --- */}
                                <div className="flex-shrink-0 md:w-auto flex justify-center order-1 md:order-none">
                                    <div className="relative group w-40 h-40 md:w-56 md:h-56 overflow-hidden rounded-2xl shadow-2xl">
                                        
                                        <div className="absolute inset-0 bg-noir-tea/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20"></div>
                                        
                                        {/* گرادیان محو روی عکس */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-noir-bg/90 via-transparent to-transparent z-10 pointer-events-none"></div>

                                        <img 
                                            src={person.avatar} 
                                            alt={person.full_name} 
                                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 transform group-hover:scale-105 z-0"
                                        />
                                    </div>
                                </div>

                                {/* --- Content Section --- */}
                                <div className="flex-1 text-center md:text-right order-2 md:order-none">
                                    
                                    {/* Name & Role */}
                                    <div className="mb-3">
                                        <h3 className="font-heading text-2xl md:text-3xl font-black text-white mb-1">
                                            {person.full_name}
                                        </h3>
                                        <p className="text-xs text-noir-tea font-bold uppercase tracking-widest opacity-80">
                                            {person.role}
                                        </p>
                                    </div>

                                    {/* Bio */}
                                    <p className="text-gray-400 text-sm leading-7 mb-5 md:pl-8">
                                        {person.bio}
                                    </p>

                                    {/* Social Links */}
                                    {/* تغییر: حذف افکت‌های حرکتی و یکسان‌سازی رنگ هاور */}
                                    <div className="flex items-center gap-4 justify-center md:justify-end">
                                        {person.instagram_url && (
                                            <a href={person.instagram_url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-noir-tea transition-colors">
                                                <FaInstagram size={18} />
                                            </a>
                                        )}
                                        {person.x_url && (
                                            <a href={person.x_url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-noir-tea transition-colors">
                                                <FaXTwitter size={18} />
                                            </a>
                                        )}
                                        {person.linkedin_url && (
                                            <a href={person.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-noir-tea transition-colors">
                                                <FaLinkedin size={18} />
                                            </a>
                                        )}
                                        {person.website_url && (
                                            <a href={person.website_url} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-noir-tea transition-colors">
                                                <FaGlobe size={18} />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default PeopleList;