// src/components/BlogSummaryList.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaCalendarAlt, FaPenNib } from 'react-icons/fa';

const BlogSummaryList = ({ posts }) => {
    
    const truncateText = (htmlContent, maxLength = 70) => {
        if (!htmlContent) return '';
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = htmlContent;
        const text = tempDiv.textContent || tempDiv.innerText || "";
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    };

    const getAuthorName = (post) => {
        if (!post.author) return 'ادمین';
        return typeof post.author === 'object' ? post.author.full_name : post.author;
    };

    if (!posts || posts.length === 0) return null;

    return (
        <section className="relative bg-noir-bg py-20 px-6 overflow-hidden">
            <div className="max-w-7xl mx-auto">
                
                {/* Header Section */}
                <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                    <div className="text-right">
                        <h2 className="font-heading font-black text-2xl md:text-3xl text-white mb-1">
                            آخرین‌های <span className="text-noir-tea">وبلاگ</span>
                        </h2>
                    </div>
                    
                    <Link 
                        to="/blog" 
                        className="group flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors duration-300 bg-white/5 px-4 py-2 rounded-full border border-white/5 hover:border-noir-tea"
                    >
                        <span className="font-medium">آرشیو مطالب</span>
                        <FaArrowLeft size={10} className="group-hover:-translate-x-1 transition-transform duration-300" />
                    </Link>
                </div>

                {/* Blog Grid: 2 Columns */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {posts.map((post) => (
                        <article 
                            key={post.id} 
                            // تغییر: ارتفاع h-36 برای موبایل و h-44 برای دسکتاپ
                            className="group relative flex flex-row bg-[#080808] rounded-2xl border border-white/5 overflow-hidden transition-all duration-500 hover:border-noir-tea/40 hover:shadow-2xl hover:shadow-noir-tea/5 h-36 md:h-44"
                        >
                            {/* Image Section */}
                            <Link 
                                to={`/blog/${post.slug}`} 
                                // تغییر: aspect-square برای مربعی شدن در موبایل، و تنظیمات md برای برگشت به حالت مستطیلی در دسکتاپ
                                className="relative h-full aspect-square md:aspect-auto md:w-44 shrink-0 overflow-hidden block"
                            >
                                <img 
                                    src={post.cover_image || post.image} 
                                    alt={post.title} 
                                    className="w-full h-full object-cover grayscale transition-all duration-700 ease-out group-hover:scale-110 group-hover:grayscale-0"
                                />
                                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500"></div>
                            </Link>

                            {/* Content Section */}
                            {/* تغییر: پدینگ p-3 برای موبایل و p-5 برای دسکتاپ */}
                            <div className="flex-grow p-3 md:p-5 flex flex-col justify-between text-right relative">
                                
                                <div>
                                    <div className="flex items-center justify-end gap-2 mb-1 opacity-60">
                                        <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                                            {new Date(post.published_at).toLocaleDateString('fa-IR')}
                                            <FaCalendarAlt size={10} className="text-noir-tea"/>
                                        </span>
                                    </div>

                                    <Link to={`/blog/${post.slug}`} className="block mb-1">
                                        {/* تغییر: سایز فونت واکنش‌گرا */}
                                        <h3 className="font-heading font-bold text-base md:text-lg text-white group-hover:text-noir-tea transition-colors duration-300 leading-snug truncate">
                                            {post.title}
                                        </h3>
                                    </Link>
                                    
                                    <p className="text-gray-400 text-xs leading-5 line-clamp-2 opacity-80 pl-2">
                                        {truncateText(post.content || post.description)}
                                    </p>
                                </div>

                                {/* Footer Tiny */}
                                <div className="pt-2 mt-1 border-t border-white/5 flex items-center justify-between">
                                    <Link 
                                        to={`/blog/${post.slug}`} 
                                        className="text-[10px] font-bold text-noir-tea hover:text-white transition-colors flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg"
                                    >
                                        مطالعه
                                        <FaArrowLeft size={8} />
                                    </Link>

                                    <div className="flex items-center gap-1 text-[10px] text-gray-500">
                                        <span>{getAuthorName(post)}</span>
                                        <FaPenNib size={8} />
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

            </div>
        </section>
    );
};

export default BlogSummaryList;