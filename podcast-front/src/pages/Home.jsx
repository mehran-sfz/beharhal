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
import EpisodeCover from '../components/EpisodeCover';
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

    const [feedError, setFeedError] = useState(false);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        let active = true;
        const load = (request, apply, onError) => request().then(({ data }) => {
            if (active) apply(data);
        }).catch((error) => {
            if (active && onError) onError(error);
        });
        const list = (data) => Array.isArray(data) ? data : (data?.results ?? []);
        Promise.all([
            load(getLatestEpisode, setHeroData),
            load(getSummaryEpisodes, (data) => setLatestEpisodes(list(data)), () => setFeedError(true)),
        ]).then(() => { if (active) setLoading(false); });
        load(getSiteImages, setSiteImages);
        load(getInfoData, (data) => setAboutInfo(Array.isArray(data) ? (data.find((item) => item.id === 1) ?? data[0]) : data));
        load(getRecentBlogPosts, (data) => setBlogPosts(list(data)));
        load(getHostsData, (data) => setPeopleList(list(data)));
        load(getPodcastSocialsData, setSocialsData);
        return () => { active = false; };
    }, [reload]);

    return (
        <div className="w-full bg-noir-bg text-noir-text overflow-x-hidden selection:bg-noir-tea selection:text-white" dir="rtl">
            
            <Header logoUrl={siteImages?.logo} socials={socialsData} />

            {/* ================= HERO SECTION ================= */}
            <section className={`behar-hero ${siteImages?.main_background ? '' : 'behar-hero--plain'} relative w-full flex items-center overflow-hidden`}>
                <div className="absolute inset-0 z-0">
                     {siteImages?.main_background && (
                        <>
                        <img 
                            src={siteImages.main_background} 
                            alt=""
                            className="w-full h-full object-cover object-[center_30%]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-noir-bg via-noir-bg/60 to-transparent"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-noir-bg via-transparent to-noir-bg/40"></div>
                        </>
                     )}
                </div>

                <div className="behar-hero-layout relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8">
                    <div className="min-w-0 space-y-5">
                        <h1 className="behar-hero-title font-heading font-black text-white leading-tight">
                            نشُد که <br/>
                            <span className="text-gray-400">نشُد...</span>
                        </h1>
                        <p className="text-lg sm:text-2xl text-gray-300 max-w-lg leading-relaxed border-r-2 border-noir-tea pr-4">
                             <span className="text-noir-tea font-bold">به هرحال</span> چاییت سرد نشه.
                            {/* به هر حال چاییت <span className="text-noir-tea font-bold">سرد نشه</span>. */}
                            <br/> <span className="text-sm opacity-60 mt-1 block">روایت‌هایی از زندگی، شکست و ادامه دادن.</span>
                        </p>
                    </div>

                    {/* Latest Episode Card (Hero) */}
                    {heroData && (
                        <div className="min-w-0 max-w-md w-full self-end">
                            <button type="button" className="behar-card w-full text-start p-3 sm:p-4 flex items-center gap-3 group hover:border-noir-tea/60 transition-colors" onClick={() => playEpisode(heroData)} aria-label={isPlaying && currentEpisode?.id === heroData.id ? `مکث ${heroData.title}` : `پخش ${heroData.title}`}>
                                <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                                    <EpisodeCover src={heroData.cover_image_url} className="w-full h-full object-cover" lazy={false} />
                                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                         {isPlaying && currentEpisode?.id === heroData.id ? 
                                            <span className="w-2 h-2 bg-noir-tea rounded-full animate-ping"></span> : 
                                            <FaPlay size={10} className="text-white" />
                                         }
                                    </div>
                                </div>
                                <div className="flex-grow min-w-0">
                                    <div className="text-[10px] text-noir-tea font-bold uppercase mb-1 tracking-wider">آخرین اپیزود</div>
                                    <span className="block text-white font-bold text-sm truncate">{heroData.title}</span>
                                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                                        <FaHeadphones size={10}/>
                                        <span>{heroData.duration}</span>
                                    </div>
                                </div>
                                <span aria-hidden="true" className="w-10 h-10 shrink-0 rounded-full border border-white/10 flex items-center justify-center text-white group-hover:bg-noir-tea group-hover:text-black group-hover:border-noir-tea transition-all">
                                    {isPlaying && currentEpisode?.id === heroData.id ? <FaPause size={12}/> : <FaPlay size={12} className="ml-1"/>}
                                </span>
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* ================= EPISODES LIST ================= */}
            {loading && <p role="status" className="px-5 py-5 text-center text-noir-muted">در حال بارگیری اپیزودها…</p>}
            {feedError && <p role="status" className="px-5 py-5 text-center text-noir-muted">دریافت اپیزودها ممکن نشد. <button type="button" className="text-noir-tea underline" onClick={() => { setFeedError(false); setLoading(true); setReload((value) => value + 1); }}>تلاش دوباره</button></p>}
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