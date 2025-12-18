// podcast-front/src/pages/Home.jsx
import React, { useEffect, useState } from 'react';
import { getLatestEpisode, getSummaryEpisodes, getSiteImages, getInfoData, getRecentBlogPosts, getHostsData, getPodcastSocialsData } from '../api/services';
import { useAudio } from '../context/AudioContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import EpisodesSummaryList from '../components/EpisodesSummaryList';
import AboutUsInfo from '../components/AboutUsInfo';
import PeopleList from '../components/PeopleList';
import BlogSummaryList from '../components/BlogSummaryList';
import { FaPlay, FaPause, FaHeadphones } from 'react-icons/fa'; 
import FeedbackSection from '../components/FeedbackSection';


const Home = () => {
    const [heroData, setHeroData] = useState(null);
    const [latestEpisodes, setLatestEpisodes] = useState([]);
    const [siteImages, setSiteImages] = useState(null);
    const [aboutInfo, setAboutInfo] = useState(null);
    const [blogPosts, setBlogPosts] = useState([]);
    const [peopleList, setPeopleList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [socialsData, setSocialsData] = useState(null);
    
    const { playEpisode, isPlaying, currentEpisode } = useAudio();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [latestRes, summaryRes, imagesRes, infoRes, blogRes, peopleRes, socialsRes] = await Promise.all([
                    getLatestEpisode(),
                    getSummaryEpisodes(),
                    getSiteImages(),
                    getInfoData(),
                    getRecentBlogPosts(),
                    getHostsData(),
                    getPodcastSocialsData()
                ]);

                // ===============================================
                // کدهای دیباگ باید اینجا (داخل try) باشند
                // ===============================================
                console.log("--- DEBUG START ---");
                console.log("1. Full Response Object:", infoRes);
                console.log("2. Response Data:", infoRes?.data); // علامت سوال برای جلوگیری از کرش احتمالی
                
                // چک کردن آرایه بودن
                const isArray = Array.isArray(infoRes?.data);
                console.log("3. Is Data Array?", isArray);

                if (isArray && infoRes.data.length > 0) {
                    console.log("4. First Item ID Type:", typeof infoRes.data[0].id);
                    console.log("5. First Item ID Value:", infoRes.data[0].id);
                } else if (infoRes?.data?.results) {
                    // شاید دیتا داخل results باشد (مثل ساختار پیجینیشن)
                    console.log("3-ALT. Data might be in 'results':", infoRes.data.results);
                }
                console.log("--- DEBUG END ---");
                // ===============================================


                setHeroData(latestRes.data);
                
                // const filteredList = summaryRes.data.filter(ep => ep.id !== latestRes.data.id);
                setLatestEpisodes(summaryRes.data);
                
                setSiteImages(imagesRes.data);

                // لاجیک پیدا کردن و ست کردن aboutInfo
                if (infoRes.data) {
                    // اگر دیتا آرایه بود (محض اطمینان) بگرد پیدا کن
                    if (Array.isArray(infoRes.data)) {
                        const targetInfo = infoRes.data.find(item => item.id == 1);
                        setAboutInfo(targetInfo);
                    } else {
                        // اگر خود آبجکت بود (که طبق لاگ شما همینطوره) مستقیم ست کن
                        setAboutInfo(infoRes.data);
                    }
                }

                if (peopleRes.data && peopleRes.data.results) {
                    setPeopleList(peopleRes.data.results);
                } else if (Array.isArray(peopleRes.data)) {
                    // محض اطمینان اگر ساختار پیجینیشن نداشت
                    setPeopleList(peopleRes.data);
                }

                setBlogPosts(blogRes.data);
                setSocialsData(socialsRes.data);

            } catch (error) {
                console.error("Error loading data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="h-screen w-full flex items-center justify-center bg-noir-bg text-noir-tea animate-pulse">...</div>;

    return (
        <div className="w-full bg-noir-bg text-noir-text overflow-x-hidden selection:bg-noir-tea selection:text-white" dir="rtl">
            
            <Header logoUrl={siteImages?.logo} socials={socialsData} />

            {/* ================= HERO SECTION ================= */}
            <section className="relative w-full h-screen flex items-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                     {siteImages?.main_background && (
                        <>
                        <img 
                            src={siteImages.main_background} 
                            alt="Cover" 
                            className="w-full h-full object-cover object-[center_30%] transition-transform duration-[20s] hover:scale-105 ease-linear"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-noir-bg via-noir-bg/60 to-transparent"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-noir-bg via-transparent to-noir-bg/40"></div>
                        </>
                     )}
                </div>

                <div className="relative z-10 w-full max-w-7xl mx-auto px-6 h-full flex flex-col justify-center">
                    <div className="w-full lg:w-2/3 space-y-6 pt-20 animate-slide-up-smooth">
                        <h1 className="font-heading font-black text-6xl sm:text-7xl lg:text-9xl text-white leading-tight drop-shadow-2xl">
                            نشُد که <br/>
                            <span className="text-gray-400">نشُد...</span>
                        </h1>
                        <p className="text-xl sm:text-2xl text-gray-300 font-light max-w-lg leading-relaxed border-r-2 border-noir-tea pr-4">
                             <span className="text-noir-tea font-bold">به هرحال</span> چاییت سرد نشه.
                            {/* به هر حال چاییت <span className="text-noir-tea font-bold">سرد نشه</span>. */}
                            <br/> <span className="text-sm opacity-60 mt-1 block">روایت‌هایی از زندگی، شکست و ادامه دادن.</span>
                        </p>
                    </div>

                    {/* Latest Episode Card (Hero) */}
                    {heroData && (
                        <div className="absolute bottom-12 left-6 lg:left-0 z-20 animate-fade-in-slow" style={{animationDelay: '0.5s'}}>
                            <div className="w-80 bg-noir-surface/80 backdrop-blur-md border border-white/10 rounded-xl p-4 flex items-center gap-4 shadow-glass hover:border-noir-tea/50 transition-colors group cursor-pointer" onClick={() => playEpisode(heroData)}>
                                <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                                    <img src={heroData.cover_image_url} alt="Latest" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                         {isPlaying && currentEpisode?.id === heroData.id ? 
                                            <span className="w-2 h-2 bg-noir-tea rounded-full animate-ping"></span> : 
                                            <FaPlay size={10} className="text-white" />
                                         }
                                    </div>
                                </div>
                                <div className="flex-grow min-w-0">
                                    <div className="text-[10px] text-noir-tea font-bold uppercase mb-1 tracking-wider">آخرین اپیزود</div>
                                    <h3 className="text-white font-bold text-sm truncate">{heroData.title}</h3>
                                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                                        <FaHeadphones size={10}/>
                                        <span>{heroData.duration}</span>
                                    </div>
                                </div>
                                <button className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white group-hover:bg-noir-tea group-hover:text-black group-hover:border-noir-tea transition-all">
                                    {isPlaying && currentEpisode?.id === heroData.id ? <FaPause size={12}/> : <FaPlay size={12} className="ml-1"/>}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* ================= EPISODES LIST ================= */}
            <EpisodesSummaryList episodes={latestEpisodes} />
            {/* ================= ABOUT / INFO SECTION ================= */}            
            <AboutUsInfo data={aboutInfo} />
            {/* ================= BLOG POSTS SECTION ================= */}
            <BlogSummaryList posts={blogPosts} />
            {/* ================= PEOPLE SECTION ================= */}
            <PeopleList people={peopleList} />
            {/* ================= FEEDBACK SECTION ================= */}
            <FeedbackSection />
            
            <Footer socials={socialsData} />
        </div>
    );
};

export default Home;