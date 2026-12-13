import React, { createContext, useState, useContext } from 'react';

const AudioContext = createContext();

// Keeping the hook with its provider keeps the existing import API stable.
// eslint-disable-next-line react-refresh/only-export-components
export const useAudio = () => useContext(AudioContext);

export const AudioProvider = ({ children }) => {
    const [currentEpisode, setCurrentEpisode] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const playEpisode = (episode) => {
        if (!episode?.audio_url) return;
        if (currentEpisode && currentEpisode.id === episode.id) {
            setIsPlaying((playing) => !playing);
        } else {
            setCurrentEpisode(episode);
            setIsPlaying(true);
        }
    };

    const togglePlay = () => {
        if (currentEpisode) {
            setIsPlaying((playing) => !playing);
        }
    };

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
            closePlayer 
        }}>
            {children}
        </AudioContext.Provider>
    );
};