// src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Episodes from './pages/Episodes';
import Blog from './pages/Blog';
import { AudioProvider } from './context/AudioContext';
import GlobalPlayer from './components/GlobalPlayer';
import BlogPost from './pages/BlogPost';
import About from './pages/About';

function App() {
  return (
    <AudioProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/episodes" element={<Episodes />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/about" element={<About />} />
        </Routes>
        
        <GlobalPlayer /> 
    </AudioProvider>
  );
}

export default App;