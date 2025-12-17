// src/components/FeedbackSection.jsx
import React, { useState } from 'react';
import { submitFeedback } from '../api/services';
import { FaPaperPlane, FaCheck, FaExclamation } from 'react-icons/fa6';

const FeedbackSection = () => {
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        message: ''
    });

    const [status, setStatus] = useState('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setErrorMessage('');

        try {
            await submitFeedback(formData);
            setStatus('success');
            setFormData({ full_name: '', email: '', message: '' });
            setTimeout(() => setStatus('idle'), 5000);
            
        } catch (error) {
            console.error("Feedback Error:", error);
            setStatus('error');
            setErrorMessage(error.response?.data?.detail || 'مشکلی پیش آمد.');
        }
    };

    return (
        // تغییر: استفاده از bg-noir-bg به جای bg-black برای هماهنگی با PeopleList
        <section className="w-full py-16 px-6 bg-noir-bg">
            <div className="max-w-lg mx-auto">
                
                {/* --- Header Section (Inspired by PeopleList) --- */}
                <div className="text-center mb-12 space-y-4">
                    {/* تغییر: استایل کپسولی دقیقاً مشابه بخش تیم ما */}
                    <span className="inline-block px-3 py-1 rounded-full bg-noir-tea/10 text-noir-tea text-xs font-bold tracking-wider border border-noir-tea/20">
                        تماس با ما
                    </span>
                    
                    <h2 className="font-heading font-black text-3xl md:text-5xl text-white">
                        صدای شما <span className="text-gray-500">شنیدنی‌ست</span>
                    </h2>
                    
                    <p className="text-gray-500 text-sm md:text-base max-w-xs mx-auto leading-relaxed">
                        روایت‌های شما برای ما ارزشمنده. اینجا بدون فیلتر با ما صحبت کنید.
                    </p>
                </div>

                {/* --- Form Section --- */}
                <div className="relative">
                    {status === 'success' ? (
                        <div className="flex flex-col items-center justify-center py-10 animate-fade-in text-center border border-dashed border-white/10 rounded-3xl bg-white/5">
                            <div className="w-14 h-14 bg-noir-tea/10 rounded-full flex items-center justify-center mb-4 border border-noir-tea/20">
                                <FaCheck className="text-noir-tea text-xl" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">پیام شما رسید!</h3>
                            <p className="text-gray-500 text-sm">ممنون که وقت گذاشتید.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            
                            <div className="space-y-4">
                                <input 
                                    type="text" 
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                    // تغییر: بوردر فوکس روی noir-tea تنظیم شد
                                    className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-noir-tea focus:bg-white/10 transition-colors duration-300"
                                    placeholder="نام شما"
                                />

                                <input 
                                    type="email" 
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-noir-tea focus:bg-white/10 transition-colors duration-300"
                                    placeholder="ایمیل (برای پاسخ)"
                                />

                                <textarea 
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-noir-tea focus:bg-white/10 transition-colors duration-300 resize-none"
                                    placeholder="هر چه می‌خواهد دل تنگت بگو..."
                                ></textarea>
                            </div>

                            {/* Error Message */}
                            {status === 'error' && (
                                <div className="flex items-center gap-3 text-red-400 text-xs bg-red-500/5 p-3 rounded-xl border border-red-500/10">
                                    <FaExclamation />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            {/* Submit Button */}
                            {/* تغییر: استفاده از bg-noir-tea و متن تیره برای کنتراست */}
                            <button 
                                type="submit" 
                                disabled={status === 'loading'}
                                className="w-full bg-noir-tea hover:bg-white text-black font-bold py-4 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale group shadow-[0_0_15px_rgba(0,0,0,0.2)]"
                            >
                                {status === 'loading' ? (
                                    <span className="text-sm">در حال ارسال...</span>
                                ) : (
                                    <>
                                        <span>ارسال دیدگاه</span>
                                        <FaPaperPlane className="text-sm group-hover:-translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
};

export default FeedbackSection;