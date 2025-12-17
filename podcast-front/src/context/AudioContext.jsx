import React, { createContext, useState, useContext } from 'react';

const AudioContext = createContext();

export const useAudio = () => useContext(AudioContext);

export const AudioProvider = ({ children }) => {
    const [currentEpisode, setCurrentEpisode] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const playEpisode = (episode) => {
        if (currentEpisode && currentEpisode.id === episode.id) {
            setIsPlaying(!isPlaying);
        } else {
            setCurrentEpisode(episode);
            setIsPlaying(true);
        }
    };

    const togglePlay = () => {
        if (currentEpisode) {
            setIsPlaying(!isPlaying);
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