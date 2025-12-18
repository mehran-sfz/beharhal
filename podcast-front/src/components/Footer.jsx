// podcast-front/src/components/Footer.jsx
import React from 'react';
import { FaInstagram, FaTelegramPlane, FaSpotify, FaYoutube, FaApple } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { SiCastbox } from 'react-icons/si';

const Footer = ({ socials }) => {
  // این آرایه تعریف می‌کند کدام فیلد دیتابیس به کدام آیکون وصل شود
  const socialLinks = [
    { 
      id: 1, 
      icon: <FaTelegramPlane size={24} />, 
      href: socials?.telegram_link, // وصل کردن به دیتای دریافتی
      label: "تلگرام" 
    },
    { 
      id: 2, 
      icon: <FaInstagram size={26} />, 
      href: socials?.instagram_link, 
      label: "اینستاگرام" 
    },
    { 
      id: 3, 
      icon: <FaXTwitter size={22} />, 
      href: socials?.x_link, 
      label: "اکس" 
    },
    { 
      id: 4, 
      icon: <FaSpotify size={24} />, 
      href: socials?.spotify_link, 
      label: "اسپاتیفای" 
    },
    { 
      id: 5, 
      icon: <FaApple size={24} />, 
      href: socials?.apple_podcasts_link, 
      label: "اپل پادکست" 
    },
    { 
      id: 6, 
      icon: <SiCastbox size={22} />, 
      href: socials?.castbox_link, 
      label: "کست‌باکس" 
    },
    { 
      id: 7, 
      icon: <FaYoutube size={24} />, 
      href: socials?.youtube_link, 
      label: "یوتیوب" 
    },
  ];

  return (
    <footer className="w-full bg-noir-bg pt-8 pb-6 px-6 font-sans" dir="rtl">
      
      <div className="mx-auto w-16 h-1 bg-noir-tea/70 rounded-full mb-5"></div>

      <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
        
        <div className="mb-6">
          <h3 className="text-2xl md:text-3xl font-heading font-bold text-white mb-2">
            به هر حال ادامه داره...
          </h3>
          <p className="text-noir-muted text-sm leading-relaxed max-w-md mx-auto opacity-80">
            پادکستی برای روزهای سخت و چای‌های سرد شده.
          </p>
        </div>

        <div className="flex items-center justify-center gap-8 mb-8">
          {socialLinks
            // فیلتر کردن: فقط آیتم‌هایی که href آن‌ها مقدار دارد (null یا خالی نیست) نمایش داده شوند
            .filter(link => link.href) 
            .map((link) => (
              <a
                key={link.id}
                href={link.href}
                target="_blank"        // باز شدن در تب جدید
                rel="noopener noreferrer" // امنیت برای لینک‌های خارجی
                aria-label={link.label}
                className="text-gray-500 hover:text-noir-tea transition-all duration-300 hover:scale-110"
              >
                {link.icon}
              </a>
          ))}
        </div>

        <div dir="ltr" className="text-xs text-white/20 font-mono text-center">
        © 2025 Be Har Hal Podcast. All rights reserved.
        <br />
        <span className='text-noir-tea'>Design by Mehran Sfz.</span>
      </div>
      </div>
    </footer>
  );
};

export default Footer;