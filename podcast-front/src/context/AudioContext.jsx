// src/context/AudioContext.jsx
import React, { createContext, useState, useContext } from 'react';

const AudioContext = createContext();

export const useAudio = () => useContext(AudioContext);

export const AudioProvider = ({ children }) => {
    const [currentEpisode, setCurrentEpisode] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const playEpisode = (episode) => {
        setCurrentEpisode(episode);
        setIsPlaying(true);
    };

    const togglePlay = () => {
        setIsPlaying(!isPlaying);
    };

    // این تابع جدید برای بستن کامل پلیر است
    const closePlayer = () => {
        setIsPlaying(false);
        setCurrentEpisode(null);
    };

    return (
        <AudioContext.Provider value={{ 
            currentEpisode, 
            isPlaying, 
            setIsPlaying, 
            playEpisode, 
            togglePlay,
            closePlayer // اضافه شده
        }}>
            {children}
        </AudioContext.Provider>
    );
};