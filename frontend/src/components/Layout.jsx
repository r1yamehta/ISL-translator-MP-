import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const ROUTE_TITLES = {
  '/': 'Home | ISL Translator',
  '/translator': 'Live Translator | ISL Translator',
  '/signing-guide': 'Signing Guide | ISL Translator',
  '/how-it-works': 'How It Works | ISL Translator',
};

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'ISL Translator';

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
