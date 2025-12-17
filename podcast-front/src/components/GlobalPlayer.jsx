// src/components/GlobalPlayer.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useAudio } from '../context/AudioContext';
import { 
    FaPlay, FaPause, FaXmark, 
    FaVolumeHigh, FaVolumeXmark, 
    FaArrowRotateLeft, FaArrowRotateRight 
} from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';

const GlobalPlayer = () => {
    const { currentEpisode, isPlaying, setIsPlaying, togglePlay, closePlayer } = useAudio();
    const audioRef = useRef(null);

    // --- State ---
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [isHovering, setIsHovering] = useState(false);

    // --- Audio Logic ---
    useEffect(() => {
        if (currentEpisode && audioRef.current) {
            if (isPlaying) {
                audioRef.current.play().catch(e => console.log("Play error:", e));
            } else {
                audioRef.current.pause();
            }
        }
    }, [currentEpisode, isPlaying]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.playbackRate = playbackRate;
        }
    }, [playbackRate]);

    const handleTimeUpdate = () => {
        if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current) setDuration(audioRef.current.duration);
    };

    const handleSeek = (e) => {
        const time = parseFloat(e.target.value);
        setCurrentTime(time);
        if (audioRef.current) audioRef.current.currentTime = time;
    };

    const handleVolumeChange = (e) => {
        const vol = parseFloat(e.target.value);
        setVolume(vol);
        if (audioRef.current) {
            audioRef.current.volume = vol;
            setIsMuted(vol === 0);
        }
    };

    const toggleMute = () => {
        if (audioRef.current) {
            const newMuteState = !isMuted;
            setIsMuted(newMuteState);
            audioRef.current.muted = newMuteState;
            if (!newMuteState && volume === 0) {
                setVolume(0.5);
                audioRef.current.volume = 0.5;
            }
        }
    };

    const skipTime = (seconds) => {
        if (audioRef.current) audioRef.current.currentTime += seconds;
    };

    const toggleSpeed = () => {
        const speeds = [1, 1.25, 1.5, 2];
        const currentIndex = speeds.indexOf(playbackRate);
        const nextIndex = (currentIndex + 1) % speeds.length;
        setPlaybackRate(speeds[nextIndex]);
    };

    const formatTime = (time) => {
        if (isNaN(time)) return "00:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    if (!currentEpisode) return null;

    const themeColor = "#ea580c"; 

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ y: 150, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 150, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="fixed bottom-0 left-0 w-full z-50 px-3 pb-3 md:px-6 md:pb-6 font-sans flex justify-center"
                dir="rtl"
            >
                {/* --- Container --- */}
                <div 
                    className="w-full max-w-4xl bg-[#0a0a0a]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-visible relative group/player"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                >
                    
                    <div className="flex flex-col w-full p-4 gap-3">
                        
                        {/* --- ROW 1: Progress Bar --- */}
                        <div className="w-full h-4 flex items-center relative group/progress" dir="ltr">
                            {/* Track Background */}
                            <div className="w-full h-1 bg-white/10 rounded-full overflow-visible relative cursor-pointer">
                                {/* Filled Track */}
                                <div 
                                    className="h-full rounded-full relative"
                                    style={{ width: `${(currentTime / duration) * 100}%`, backgroundColor: themeColor }}
                                >
                                    {/* The Knob */}
                                    <div className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-md transition-transform duration-200 ${isHovering ? 'scale-125' : 'scale-0 group-hover/progress:scale-100'}`} />
                                </div>
                            </div>

                            {/* Range Input for Clicking/Dragging */}
                            <input 
                                type="range" 
                                min="0" 
                                max={duration || 100} 
                                value={currentTime} 
                                onChange={handleSeek}
                                className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer z-20"
                            />
                        </div>


                        {/* --- ROW 2: Main Controls & Info --- */}
                        <div className="flex items-center justify-between gap-4">

                            {/* 1. Episode Info (Right) */}
                            <div className="flex items-center gap-3 w-full md:w-1/3 min-w-0">
                                <img 
                                    src={currentEpisode.cover_image_url} 
                                    alt="Cover" 
                                    className={`w-12 h-12 rounded-lg object-cover border border-white/5 shadow-sm ${isPlaying ? 'animate-pulse-slow' : ''}`} 
                                />
                                <div className="flex flex-col min-w-0 justify-center">
                                    <h4 className="text-sm font-bold text-white truncate leading-tight">
                                        {currentEpisode.title}
                                    </h4>
                                    
                                    <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-1 truncate font-mono">
                                        <span dir="ltr">{formatTime(currentTime)} / {formatTime(duration)}</span>
                                        <span className="w-1 h-1 bg-gray-600 rounded-full hidden sm:block"></span>
                                        <span className="hidden sm:inline font-sans">
                                            {isPlaying ? "در حال پخش" : "متوقف شده"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* 2. Playback Controls (Center) */}
                            <div className="flex items-center justify-center gap-3 md:gap-5">
                                <button 
                                    onClick={() => skipTime(10)} 
                                    className="text-gray-400 hover:text-white transition-colors p-2 hidden sm:block active:scale-90"
                                    title="10s Forward"
                                >
                                    <FaArrowRotateLeft className="text-lg" />
                                </button>

                                <button 
                                    onClick={togglePlay}
                                    className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 text-white shadow-lg shadow-orange-500/20 border border-white/10"
                                    style={{ backgroundColor: themeColor }}
                                >
                                    {isPlaying ? <FaPause className="text-lg" /> : <FaPlay className="text-lg ml-0.5" />}
                                </button>

                                <button 
                                    onClick={() => skipTime(-10)} 
                                    className="text-gray-400 hover:text-white transition-colors p-2 hidden sm:block active:scale-90"
                                    title="10s Back"
                                >
                                    <FaArrowRotateRight className="text-lg" />
                                </button>
                            </div>

                            {/* 3. Volume & Tools (Left) */}
                            <div className="flex items-center justify-end gap-2 md:gap-3 w-auto md:w-1/3">
                                
                                {/* کانتینر صدا - اصلاح شده */}
                                <div className="hidden md:flex items-center h-9 bg-white/5 hover:bg-white/10 rounded-full transition-all duration-300 border border-transparent hover:border-white/5 group/vol" dir="ltr">
                                    
                                    {/* دکمه آیکون */}
                                    <button 
                                        onClick={toggleMute} 
                                        className="w-9 h-full flex items-center justify-center text-gray-400 group-hover/vol:text-white transition-colors shrink-0 z-10"
                                    >
                                        {isMuted || volume === 0 ? <FaVolumeXmark size={14}/> : <FaVolumeHigh size={14}/>}
                                    </button>

                                    {/* اسلایدر صدا - با استایل پر شونده */}
                                    <div className="w-0 group-hover/vol:w-24 transition-all duration-300 ease-out flex items-center overflow-hidden">
                                        <input 
                                            type="range" 
                                            min="0" 
                                            max="1" 
                                            step="0.01" 
                                            value={isMuted ? 0 : volume} 
                                            onChange={handleVolumeChange}
                                            className="w-full h-1.5 mr-3 rounded-full cursor-pointer appearance-none focus:outline-none"
                                            style={{
                                                // گرادینت برای پر کردن نوار صدا تا جایی که انتخاب شده
                                                background: `linear-gradient(to right, ${themeColor} ${(isMuted ? 0 : volume) * 100}%, rgba(255, 255, 255, 0.15) ${(isMuted ? 0 : volume) * 100}%)`
                                            }}
                                        />
                                        {/* استایل داخلی برای هندل اسلایدر */}
                                        <style>{`
                                            input[type=range]::-webkit-slider-thumb {
                                                -webkit-appearance: none;
                                                height: 10px;
                                                width: 10px;
                                                border-radius: 50%;
                                                background: #fff;
                                                box-shadow: 0 0 5px rgba(0,0,0,0.3);
                                                opacity: 0; 
                                                transition: opacity 0.2s;
                                            }
                                            .group\\/vol:hover input[type=range]::-webkit-slider-thumb {
                                                opacity: 1;
                                            }
                                        `}</style>
                                    </div>
                                </div>

                                {/* Speed Button */}
                                <button 
                                    onClick={toggleSpeed}
                                    className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-[10px] font-bold border border-white/5 transition-all flex items-center justify-center active:scale-95"
                                >
                                    {playbackRate}x
                                </button>

                                <div className="w-px h-5 bg-white/10 hidden md:block"></div>

                                {/* Close Button */}
                                <button 
                                    onClick={closePlayer}
                                    className="w-8 h-8 rounded-full hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-all flex items-center justify-center active:scale-95"
                                >
                                    <FaXmark />
                                </button>
                            </div>

                        </div>
                    </div>

                    {/* Hidden Audio Element */}
                    <audio 
                        ref={audioRef} 
                        src={currentEpisode.audio_url} 
                        onTimeUpdate={handleTimeUpdate}
                        onLoadedMetadata={handleLoadedMetadata}
                        onEnded={() => setIsPlaying(false)}
                        onPause={() => setIsPlaying(false)}
                        onPlay={() => setIsPlaying(true)}
                    />
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default GlobalPlayer;