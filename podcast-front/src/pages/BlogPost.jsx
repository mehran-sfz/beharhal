// src/pages/BlogPost.jsx
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBlogPostBySlug, getSiteImages, getPodcastSocialsData } from '../api/services';
import { FaArrowRight, FaCalendarAlt, FaUser, FaClock, FaShareAlt, FaTelegramPlane, FaCheck } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

import Header from '../components/Header';
import Footer from '../components/Footer';

const BlogPost = () => {
    const { slug } = useParams();
    
    const [result, setResult] = useState(null);
    const [retry, setRetry] = useState(0);
    const current = result?.slug === slug && result.retry === retry ? result : null;
    const post = current?.post;
    const loading = !current;
    const [siteImages, setSiteImages] = useState(null);
    const [isCopied, setIsCopied] = useState(false);
    const [socialsData, setSocialsData] = useState(null);

    useEffect(() => {
        getSiteImages().then(res => setSiteImages(res.data)).catch(console.error);
        getPodcastSocialsData().then(res => setSocialsData(res.data)).catch(console.error);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        getBlogPostBySlug(slug, controller.signal).then(({ data }) => {
            if (!controller.signal.aborted) setResult({ slug, retry, post: data });
        }).catch((error) => {
            if (!controller.signal.aborted) setResult({ slug, retry, notFound: error.response?.status === 404 });
        });
        return () => controller.abort();
    }, [slug, retry]);

    const getAuthorName = () => {
        if (!post.author) return 'ادمین';
        return typeof post.author === 'object' ? post.author.full_name : post.author;
    };

    // --- توابع اشتراک‌گذاری پیشرفته ---
    
    // ۱. تابع استخراج خلاصه متن (حذف تگ‌های HTML برای نمایش در سوشال مدیا)
    const getExcerpt = () => {
        if (!post || !post.content) return '';
        // یک المان موقت می‌سازیم تا متن خالص را از HTML بیرون بکشیم
        const tmp = document.createElement("DIV");
        tmp.innerHTML = post.content;
        let text = tmp.textContent || tmp.innerText || "";
        // انتخاب ۱۵۰ کاراکتر اول + سه نقطه
        return text.length > 150 ? text.substring(0, 150) + "..." : text;
    };

    const shareUrl = window.location.href;
    const shareTitle = post ? post.title : '';
    const shareText = getExcerpt(); // متن خلاصه شده

    const handleTelegramShare = () => {
        const textToSend = `${shareTitle}\n\n${shareText}`;
        const url = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(textToSend)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const handleXShare = () => {
        const textToSend = `${shareTitle}\n\n${shareText}\n\n${shareUrl}`;
        const url = `https://x.com/intent/tweet?text=${encodeURIComponent(textToSend)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };
    // -------------------------

    if (loading) {
        return (
            <div className="w-full min-h-screen bg-noir-bg flex flex-col" dir="rtl">
                <Header logoUrl={siteImages?.logo} socials={socialsData} />
                <div className="flex-grow flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-noir-tea border-t-transparent rounded-full animate-spin"></div>
                </div>
                <Footer />
            </div>
        );
    }

    if (!post) return (
        <div className="min-h-screen flex flex-col" dir="rtl">
            <Header logoUrl={siteImages?.logo} socials={socialsData} />
            <main className="flex-1 mx-auto max-w-lg w-full px-5 pt-32 pb-12 text-center">
                <div className="behar-card p-6">
                    <h1 className="text-xl">{current.notFound ? 'این نوشته پیدا نشد.' : 'دریافت نوشته ممکن نشد.'}</h1>
                    {!current.notFound && <button type="button" className="mt-4 ml-4 text-noir-tea underline" onClick={() => setRetry((value) => value + 1)}>تلاش دوباره</button>}
                    <Link to="/blog" className="mt-4 inline-block text-noir-tea underline">بازگشت به وبلاگ</Link>
                </div>
            </main>
            <Footer socials={socialsData} />
        </div>
    );

    return (
        <div className="w-full min-h-screen bg-noir-bg text-gray-200 font-body flex flex-col selection:bg-noir-tea selection:text-white" dir="rtl">
            <Header logoUrl={siteImages?.logo} socials={socialsData} />

            <main className="flex-grow pt-32 pb-20 px-6 md:px-16 lg:px-24 relative z-10">
                <article className="max-w-4xl mx-auto animate-slide-up-smooth">
                    
                    {/* Back Button */}
                    <div className="mb-6 flex justify-start">
                        <Link 
                            to="/blog" 
                            className="group flex items-center gap-2 text-gray-500 hover:text-noir-tea transition-colors text-sm font-bold"
                        >
                            <span className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center group-hover:border-noir-tea/50 transition-colors">
                                <FaArrowRight className="text-xs" />
                            </span>
                            بازگشت به لیست مقالات
                        </Link>
                    </div>

                    {/* Featured Image */}
                    <div className="w-full aspect-video rounded-[2rem] overflow-hidden mb-8 shadow-2xl shadow-black/50 border border-white/5">
                        <img 
                            src={post.cover_image || post.image} 
                            alt={post.title} 
                            className="w-full h-full object-cover" 
                        />
                    </div>

                    {/* Meta Data */}
                    <div className="mb-12 border-b border-white/10 pb-8">
                        {post.category && (
                            <span className="inline-block text-noir-tea text-xs font-bold tracking-wider mb-3 uppercase">
                                {typeof post.category === 'object' ? post.category.title : post.category}
                            </span>
                        )}

                        <h1 className="font-heading font-black text-3xl md:text-5xl lg:text-6xl text-white leading-tight mb-6">
                            {post.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-400 font-mono">
                            <div className="flex items-center gap-2">
                                <FaUser className="text-noir-tea" size={16} />
                                <span>{getAuthorName()}</span>
                            </div>
                            <span className="text-gray-600">|</span>
                            <div className="flex items-center gap-2">
                                <FaCalendarAlt className="text-noir-tea" size={16} />
                                <span className="mt-1">{new Date(post.published_at).toLocaleDateString('fa-IR')}</span>
                            </div>
                            <span className="text-gray-600">|</span>
                            <div className="flex items-center gap-2">
                                <FaClock className="text-noir-tea" size={16} />
                                <span className="mt-1 text-noir-tea">
                                    {post.duration ? `${post.duration} دقیقه مطالعه` : 'خواندن کوتاه'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="mb-16 md:px-4">
                        <div 
                            className="font-blog prose prose-invert prose-lg md:prose-xl max-w-none 
                            prose-headings:font-heading prose-headings:text-white prose-headings:font-bold
                            prose-p:text-gray-300 prose-p:leading-8 prose-p:text-justify
                            prose-a:text-noir-tea prose-a:no-underline hover:prose-a:underline 
                            prose-strong:text-white prose-strong:font-bold
                            prose-img:rounded-3xl prose-img:shadow-xl prose-img:my-8
                            prose-blockquote:border-r-4 prose-blockquote:border-noir-tea prose-blockquote:bg-transparent prose-blockquote:text-gray-400 prose-blockquote:pr-4 prose-blockquote:italic"
                            dangerouslySetInnerHTML={{ __html: post.content }}
                        />
                    </div>

                    {/* 5. Share Section - Updated Layout & Logic */}
                    <div className="w-full border-t border-white/10 pt-8 mt-10">
                        <div className="flex flex-col md:flex-row items-center justify-center md:justify-between gap-6">
                            
                            {/* متن اشتراک‌گذاری (سمت راست در دسکتاپ RTL) */}
                            <span className="text-gray-500 text-sm font-bold">
                                اشتراک‌گذاری در:
                            </span>

                            {/* گروه دکمه‌ها (سمت چپ در دسکتاپ RTL) */}
                            <div className="flex flex-wrap justify-center items-center gap-4">
                                {/* دکمه تلگرام */}
                                <button 
                                    onClick={handleTelegramShare}
                                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-[#0088cc] hover:text-white transition-all hover:scale-110"
                                    title="اشتراک‌گذاری در تلگرام"
                                >
                                    <FaTelegramPlane size={18} />
                                </button>
                                
                                {/* دکمه X (توییتر) */}
                                <button 
                                    onClick={handleXShare}
                                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-black hover:text-white hover:border-white/20 transition-all hover:scale-110"
                                    title="اشتراک‌گذاری در X"
                                >
                                    <FaXTwitter size={18} />
                                </button>

                                {/* دکمه کپی لینک */}
                                <button 
                                    onClick={handleCopyLink}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-[0_4px_15px_rgba(234,179,8,0.2)] active:scale-95
                                    ${isCopied 
                                        ? 'bg-green-500 text-white' 
                                        : 'bg-noir-tea text-black hover:bg-white'
                                    }`}
                                >
                                    {isCopied ? <FaCheck /> : <FaShareAlt />}
                                    <span>{isCopied ? 'کپی شد!' : 'کپی لینک'}</span>
                                </button>
                            </div>
                            
                        </div>
                    </div>

                </article>
            </main>

            <Footer socials={socialsData} />
        </div>
    );
};

export default BlogPost;