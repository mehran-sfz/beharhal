import React from 'react';
import LiquidGlass from 'liquid-glass-react';

const LiquidButton = ({ children, onClick, className = "" }) => {
  return (
    <div className={`relative inline-block group cursor-pointer ${className}`} onClick={onClick}>
      {/* تنظیمات افکت مایع:
        displacementScale: شدت اعوجاج (هرچی بیشتر، مایع‌تر)
        elasticity: حالت فنری و ژله‌ای (0.35 عدد خوبیه)
        blurAmount: مقدار تاری شیشه
        cornerRadius: گردی گوشه‌ها
      */}
      <LiquidGlass
        displacementScale={40}
        blurAmount={0.08}
        saturation={110}
        aberrationIntensity={1}
        elasticity={0.35}
        cornerRadius={100} // کاملا گرد برای دکمه
        padding="12px 32px"
      >
        <div className="flex items-center gap-2 font-bold text-brand-coffee group-hover:text-brand-terracotta transition-colors relative z-10">
          {children}
        </div>
      </LiquidGlass>
      
      {/* یک هاله رنگی پشت دکمه که وقتی موس میره روش دیده میشه */}
      <div className="absolute inset-0 bg-brand-terracotta/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
    </div>
  );
};

export default LiquidButton;