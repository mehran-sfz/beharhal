// src/pages/About.jsx
import React, { useEffect, useState } from "react";
import {
  getInfoData,
  getPeopleData,
  getDonationlinksData,
  getSiteImages,
  getGuestsData,
  getPodcastSocialsData
} from "../api/services";
import Header from "../components/Header";
import Footer from "../components/Footer";
import {
  FaHeart,
  FaExternalLinkAlt,
  FaCoffee,
  FaInstagram,
  FaLinkedin,
  FaMicrophone,
  FaTimes,
  FaGlobe,
  FaHourglassHalf,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

const About = () => {
  const [infoData, setInfoData] = useState(null);
  const [peopleList, setPeopleList] = useState([]);
  const [guestsList, setGuestsList] = useState([]);
  const [donationLinks, setDonationLinks] = useState([]);
  const [siteImages, setSiteImages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [socialsData, setSocialsData] = useState(null);

  // تابع محاسبه تعداد روزهای گذشته
  const calculateDaysPassed = (dateString) => {
    if (!dateString) return null;
    const start = new Date(dateString);
    const now = new Date();
    const difference = now.getTime() - start.getTime();
    const days = Math.ceil(difference / (1000 * 3600 * 24));
    const persianDate = new Date(dateString).toLocaleDateString("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return { days, persianDate };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [infoRes, peopleRes, donationRes, imagesRes, guestsRes, socialsRes] =
          await Promise.all([
            getInfoData(),
            getPeopleData(),
            getDonationlinksData(),
            getSiteImages(),
            getGuestsData(),
            getPodcastSocialsData()
          ]);

        if (Array.isArray(infoRes.data)) {
          setInfoData(
            infoRes.data.find((item) => item.id === 1) || infoRes.data[0]
          );
        } else {
          setInfoData(infoRes.data);
        }

        if (peopleRes.data?.results) setPeopleList(peopleRes.data.results);
        else if (Array.isArray(peopleRes.data)) setPeopleList(peopleRes.data);

        if (donationRes.data?.results)
          setDonationLinks(donationRes.data.results);
        else if (Array.isArray(donationRes.data))
          setDonationLinks(donationRes.data);

        if (guestsRes.data?.results) setGuestsList(guestsRes.data.results);
        else if (Array.isArray(guestsRes.data)) setGuestsList(guestsRes.data);

        setSiteImages(imagesRes.data);
        setSocialsData(socialsRes.data);
      } catch (error) {
        console.error("Error loading about page data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setSelectedGuest(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  if (loading)
    return (
      <div className="h-screen w-full flex items-center justify-center bg-noir-bg text-noir-tea">
        <span className="animate-pulse font-heading text-xl">...</span>
      </div>
    );

  return (
    <div
      className="min-h-screen bg-noir-bg text-gray-200 selection:bg-noir-tea selection:text-white relative"
      dir="rtl"
    >
      <Header logoUrl={siteImages?.logo} socials={socialsData} />

      {/* ================= HERO SECTION ================= */}
      <section className="pt-40 pb-20 px-6 text-center relative">
        <h1 className="font-heading font-black text-5xl md:text-7xl text-white mb-6 drop-shadow-2xl">
          ما کی هستیم؟
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto font-light leading-relaxed">
          روایتی از پشت صحنه‌ی ضبط، جایی که زندگی واقعی جریان دارد.
        </p>
      </section>

      {/* ================= MAIN CONTENT ================= */}
      {infoData && (
        <section className="py-12 px-6">
          <div className="max-w-6xl mx-auto space-y-24 md:space-y-32">
            {/* ---------------- SECTION 1: OUR STORY ---------------- */}
            <div className="flex flex-col md:grid md:grid-cols-2 gap-10 md:gap-12 items-start">
              {/* Text Side */}
              <div className="space-y-6 md:space-y-8 order-2 md:order-1">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-[1px] bg-noir-tea"></span>
                    <span className="text-noir-tea font-bold tracking-widest uppercase text-sm">
                      داستان ما
                    </span>
                  </div>

                  <h2 className="text-3xl md:text-5xl font-heading font-black text-white leading-tight">
                    {infoData.title}
                  </h2>
                </div>

                <div
                  className="prose prose-invert text-gray-400 leading-8 text-justify
                                    prose-headings:text-white prose-a:text-noir-tea hover:prose-a:underline max-w-none"
                  dangerouslySetInnerHTML={{ __html: infoData.description }}
                ></div>
              </div>

              {/* Image Side (با افکت محو شدن و هاور جدید) */}
              <div className="order-1 md:order-2 flex justify-center md:justify-end w-full">
                <div className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl group transition-transform duration-500 mx-auto md:mx-0">
                  <img
                    src={infoData.main_cover}
                    alt={infoData.title}
                    className="w-full h-auto object-cover 
                                        grayscale brightness-90 opacity-90 
                                        transition-all duration-700 ease-in-out
                                        group-hover:grayscale-0 group-hover:brightness-110 group-hover:opacity-100 group-hover:scale-105"
                  />
                  {/* گرادیان محو کننده پایین تصویر */}
                  <div className="absolute inset-0 bg-gradient-to-t from-noir-bg via-transparent to-transparent opacity-90 transition-opacity duration-700 group-hover:opacity-60"></div>
                </div>
              </div>
            </div>

            {/* ---------------- SECTION 2: HOW IT STARTED ---------------- */}
            {infoData.how_its_started && (
              <div className="flex flex-col md:grid md:grid-cols-2 gap-10 md:gap-16 items-center">
                {/* Image Side */}
                <div className="order-1 w-full flex justify-center md:justify-start">
                  {siteImages?.extra_image_1 ? (
                    <div className="relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl group transition-transform duration-500 mx-auto md:mx-0">
                      <img
                        src={siteImages.extra_image_1}
                        alt="شروع ماجرا"
                        className="w-full h-auto object-cover 
                                                grayscale brightness-90 opacity-90 
                                                transition-all duration-700 ease-in-out
                                                group-hover:grayscale-0 group-hover:brightness-110 group-hover:opacity-100 group-hover:scale-105"
                      />
                      {/* گرادیان محو کننده پایین تصویر */}
                      <div className="absolute inset-0 bg-gradient-to-t from-noir-bg via-transparent to-transparent opacity-90 transition-opacity duration-700 group-hover:opacity-60"></div>
                    </div>
                  ) : (
                    <div className="w-full h-64 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 border-dashed">
                      <span className="text-gray-600 text-sm">
                        تصویر داستان شروع
                      </span>
                    </div>
                  )}
                </div>

                {/* Text Side (بهینه‌سازی شده برای موبایل) */}
                <div className="space-y-8 order-2 w-full">
                  <div className="space-y-4 text-right md:text-right">
                    {" "}
                    {/* تغییر به text-right برای موبایل */}
                    <div className="flex items-center gap-3 justify-start md:justify-start">
                      {" "}
                      {/* تغییر به justify-start برای موبایل */}
                      <span className="w-12 h-[1px] bg-noir-tea"></span>
                      <span className="text-noir-tea font-bold tracking-widest uppercase text-sm">
                        نقطه آغاز
                      </span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-heading font-black text-white leading-tight">
                      چطور همه چیز{" "}
                      <span className="text-gray-500">شروع شد؟</span>
                    </h2>
                  </div>

                {/* نمایش تاریخ و شمارنده - ریسپانسیو */}
                {infoData.stablishment_date && (
                <div className="flex flex-col md:flex-row gap-6 md:gap-10 border-b border-white/10 pb-6 items-start md:items-center text-right">
                    
                    {/* بخش اول: تعداد روزهای گذشته */}
                    <div className="flex flex-col items-start">
                    <span className="text-white font-bold text-lg md:text-base">
                        {calculateDaysPassed(infoData.stablishment_date).days.toLocaleString("fa-IR")}
                    </span>
                    <span className="text-xs text-gray-500">
                        روز از تصمیم شروعمون گذشته
                    </span>
                    </div>

                    {/* یک جداکننده کوچک فقط برای دسکتاپ (اختیاری - اگر دوست داشتید) */}
                    {/* <div className="hidden md:block w-[1px] h-8 bg-white/10"></div> */}

                    {/* بخش دوم: تاریخ شمسی */}
                    <div className="flex flex-col justify-center items-start">
                    <span className="text-white font-bold text-lg md:text-base">
                        {calculateDaysPassed(infoData.stablishment_date).persianDate}
                    </span>
                    <span className="text-xs text-gray-500 mb-1">
                        تاریخ اولین قدم
                    </span>
                    </div>
                </div>
                )}
                  {/* متن با آیکون نقل قول اصلاح شده */}
                  <div className="relative pt-2">
                    {/* Decorative quote icon - Position fixed for mobile */}
                    <div className="absolute -top-6 right-0 md:-right-8 text-white opacity-[0.03] text-8xl md:text-9xl font-serif select-none pointer-events-none">
                      ”
                    </div>

                    <p className="text-gray-300 leading-8 text-justify whitespace-pre-line relative z-10">
                      {infoData.how_its_started}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================= TEAM SECTION ================= */}
      {peopleList.length > 0 && (
        <section className="py-24 px-6 relative">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 space-y-4">
<div className="flex items-center justify-center gap-3">
  <span className="w-8 h-[1px] bg-noir-tea"></span>
  
  <span className="text-noir-tea font-bold tracking-wider uppercase">
    درباره
  </span>
  
  <span className="w-8 h-[1px] bg-noir-tea"></span>
</div>
              <h3 className="text-4xl md:text-5xl font-heading font-black text-white">
                خالقینِ <span className="text-gray-500">این روایت</span>
              </h3>
            </div>

            <div className="flex flex-wrap justify-center gap-10">
              {peopleList.map((person) => (
                <div
                  key={person.id}
                  className="w-full max-w-xs group relative h-auto md:h-[450px] rounded-3xl overflow-hidden bg-black md:bg-noir-surface cursor-pointer perspective-1000 flex flex-col md:block"
                >
                  {/* Image */}
                  <div className="relative w-full h-64 md:absolute md:inset-0 md:h-full shrink-0 z-0">
                    <img
                      src={person.avatar}
                      alt={person.full_name}
                      className="w-full h-full object-cover object-top transition-all duration-700 
                                            grayscale-0 scale-100 
                                            md:grayscale md:scale-105 md:group-hover:scale-100 md:group-hover:grayscale-0"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent transition-all duration-500
                                            opacity-100
                                            md:from-black md:via-black/40 md:to-transparent md:opacity-80 md:group-hover:opacity-95"
                    ></div>
                  </div>

                  {/* Text Info */}
                  <div className="flex-1 flex flex-col justify-between bg-transparent md:absolute md:inset-0 z-10 relative -mt-6 md:mt-0">
                    <div
                      className="p-6 md:p-8 md:absolute md:bottom-0 md:left-0 md:w-full transform transition-transform duration-500 
                                            translate-y-0 
                                            md:translate-y-0 md:group-hover:-translate-y-12 pb-2 md:pb-8"
                    >
                      <h4 className="text-2xl md:text-3xl font-heading font-black text-white mb-2">
                        {person.full_name}
                      </h4>
                      <p className="text-noir-tea font-bold uppercase tracking-wider text-sm">
                        {person.role}
                      </p>
                    </div>

                    <div
                      className="p-6 pt-0 md:p-8 md:pt-4 md:absolute md:bottom-0 md:left-0 md:w-full md:flex md:flex-col md:justify-end md:h-full md:bg-gradient-to-t md:from-black md:via-black/80 md:to-transparent transition-all duration-500
                                            opacity-100 translate-y-0
                                            md:opacity-0 md:translate-y-full md:group-hover:opacity-100 md:group-hover:translate-y-0"
                    >
                      <p className="text-gray-300 text-sm leading-relaxed mb-6 line-clamp-4">
                        {person.bio}
                      </p>
                      <div className="flex items-center gap-4">
                        {person.instagram_url && (
                          <a
                            href={person.instagram_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-noir-tea hover:text-black transition-all"
                          >
                            <FaInstagram size={18} />
                          </a>
                        )}
                        {person.x_url && (
                          <a
                            href={person.x_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-noir-tea hover:text-black transition-all"
                          >
                            <FaXTwitter size={18} />
                          </a>
                        )}
                        {person.linkedin_url && (
                          <a
                            href={person.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-noir-tea hover:text-black transition-all"
                          >
                            <FaLinkedin size={18} />
                          </a>
                        )}
                        {person.website_url && (
                          <a
                            href={person.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-noir-tea hover:text-black transition-all"
                          >
                            <FaGlobe size={18} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= GUESTS SECTION ================= */}
      {guestsList.length > 0 && (
        <section className="py-24 px-6 bg-noir-bg">
          <div className="max-w-6xl mx-auto text-center">

<div className="flex items-center justify-center gap-3">
  <span className="w-8 h-[1px] bg-noir-tea"></span>
  



            <h3 className="text-3xl font-heading font-black text-white mb-2">
              مهمان‌های ما
            </h3>

  
  <span className="w-8 h-[1px] bg-noir-tea"></span>
</div>
  

            <p className="text-gray-500 text-sm mb-12">
              با کلیک روی تصاویر، درباره آن‌ها بیشتر بدانید
            </p>

            <div className="flex flex-wrap justify-center gap-8">
              {guestsList.map((guest) => (
                <button
                  key={guest.id}
                  onClick={() => setSelectedGuest(guest)}
                  className="group flex flex-col items-center gap-3 focus:outline-none"
                >
                  <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full p-[2px] border border-white/10 group-hover:border-noir-tea transition-colors duration-300">
                    <img
                      src={guest.image}
                      alt={guest.full_name}
                      className="w-full h-full rounded-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                    />
                  </div>
                  <span className="text-xs md:text-sm text-gray-400 group-hover:text-white transition-colors font-bold">
                    {guest.full_name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= GUEST MODAL ================= */}
      {selectedGuest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backdropFilter: "blur(5px)" }}
        >
          <div
            className="absolute inset-0 bg-black/90 transition-opacity"
            onClick={() => setSelectedGuest(null)}
          ></div>

          <div className="relative bg-noir-surface border border-white/10 rounded-2xl w-full max-w-3xl flex flex-col md:flex-row overflow-hidden shadow-2xl animate-fadeInUp max-h-[85vh] md:max-h-[500px]">
            <button
              onClick={() => setSelectedGuest(null)}
              className="absolute top-4 left-4 z-20 p-2 bg-black/50 text-white rounded-full hover:bg-red-500/80 transition-colors"
            >
              <FaTimes size={16} />
            </button>

            <div className="relative h-56 w-full md:w-72 md:h-auto shrink-0 bg-black">
              <img
                src={selectedGuest.image}
                alt={selectedGuest.full_name}
                className="absolute inset-0 w-full h-full object-cover grayscale"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-noir-surface via-transparent to-transparent md:bg-gradient-to-r md:from-noir-surface md:via-transparent"></div>
            </div>

            <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-black/20 [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-noir-tea/50 transition-colors">
              <div className="p-6 md:p-8 flex flex-col justify-center min-h-full">
                <h3 className="text-2xl font-heading font-bold text-white mb-2">
                  {selectedGuest.full_name}
                </h3>
                <div className="flex gap-3 mb-5 text-noir-tea">
                  {selectedGuest.instagram && (
                    <a
                      href={selectedGuest.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      <FaInstagram size={20} />
                    </a>
                  )}
                  {selectedGuest.linkedin && (
                    <a
                      href={selectedGuest.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      <FaLinkedin size={20} />
                    </a>
                  )}
                </div>
                {selectedGuest.bio && (
                  <p className="text-gray-300 leading-7 text-sm text-justify mb-6 border-l border-white/10 pl-4">
                    {selectedGuest.bio}
                  </p>
                )}
                {selectedGuest.related_episodes?.length > 0 && (
                  <div>
                    <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider mb-2 block flex items-center gap-1">
                      <FaMicrophone size={10} /> اپیزودهای مرتبط
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedGuest.related_episodes.map((ep) => (
                        <div
                          key={ep.id}
                          className="text-[11px] bg-white/5 text-gray-300 px-3 py-1.5 rounded border border-white/5 flex items-center gap-2 cursor-default hover:bg-white/10 transition-all"
                        >
                          <span className="text-noir-tea font-bold">
                            فصل {ep.season_number}، اپیزود {ep.episode_number}
                          </span>
                          <span className="w-[1px] h-3 bg-white/20"></span>
                          <span>{ep.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}


{/* ================= DONATION SECTION (FIXED ICONS) ================= */}
      {donationLinks.length > 0 && (
        <section className="relative py-28 px-6 mt-12 overflow-hidden">
          {/* Background Ambient Glow */}
          {/* <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-noir-tea/5 rounded-full blur-[100px] pointer-events-none"></div> */}

          <div className="relative z-10 max-w-5xl mx-auto">
            {/* Title Section */}
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center justify-center p-3">


<div className="flex items-center justify-center gap-3">
  <span className="w-8 h-[1px] bg-noir-tea"></span>



                <FaHeart className="text-red-500 text-xl animate-pulse" />


  <span className="w-8 h-[1px] bg-noir-tea"></span>
</div>


              </div>
              <h3 className="text-4xl md:text-5xl font-heading font-black text-white drop-shadow-lg">
                همراهِ <span className="text-noir-tea">مسیر ما</span> باشید
              </h3>
              <p className="text-gray-400 text-base md:text-lg max-w-xl mx-auto leading-relaxed font-light">
                شنیده شدن داستان‌های بیشتر نیازمند حمایت شماست.
                <br className="hidden md:block" />
                کمک کنید تا چراغ این خانه روشن بماند.
              </p>
            </div>

            {/* Donation Cards Grid */}
            <div className="flex flex-wrap justify-center gap-6">
              {donationLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex items-center gap-4 bg-noir-surface/70 backdrop-blur-sm px-6 py-4 rounded-2xl 
                             transition-all duration-300 hover:border-noir-tea/50 hover:bg-noir-surface hover:-translate-y-1 hover:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]
                             min-w-[280px] flex-1 md:flex-none justify-between overflow-hidden"
                >
                  {/* Hover Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-noir-tea/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  <div className="flex items-center gap-4 z-10">
                    {/* ICON CONTAINER - سایز بزرگتر شده */}
                    <div className="shrink-0 w-14 h-14 rounded-full bg-white/5 flex items-center justify-center border border-white/5 group-hover:border-noir-tea/30 group-hover:bg-noir-tea/10 transition-colors overflow-hidden relative">
                    {link.icon ? (
                        <img
                        src={link.icon}
                        alt={link.platform_name}
                        className="w-full h-full object-cover filter group-hover:brightness-110"
                        />
                    ) : (
                        <FaCoffee className="text-2xl text-gray-400 group-hover:text-noir-tea transition-colors" />
                    )}
                    </div>
                                        
                    <span className="font-bold text-gray-200 text-lg group-hover:text-white transition-colors">
                      {link.platform_name}
                    </span>
                  </div>

                  {/* <FaExternalLinkAlt className="text-sm text-gray-600 group-hover:text-noir-tea transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300 z-10" /> */}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer socials={socialsData} />
    </div>
  );
};

export default About;
