import { lazy, Suspense } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import { AudioProvider } from './context/AudioContext';
import GlobalPlayer from './components/GlobalPlayer';

const Episodes = lazy(() => import('./pages/Episodes'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const About = lazy(() => import('./pages/About'));

function App() {
  return (
    <AudioProvider>
      <Suspense fallback={<p role="status" className="p-12 text-center text-noir-muted">در حال بارگیری…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/episodes" element={<Episodes />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<main className="p-10 text-center"><h1 className="text-2xl">این صفحه پیدا نشد</h1><Link className="mt-4 inline-block text-noir-tea underline" to="/">بازگشت به خانه</Link></main>} />
        </Routes>
      </Suspense>
      <GlobalPlayer />
    </AudioProvider>
  );
}

export default App;
