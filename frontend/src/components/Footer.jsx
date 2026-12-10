import { Link } from 'react-router-dom';
import { ArrowRightIcon, BrandMarkIcon, CheckIcon } from './Icons';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  function handleBackToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link to="/" className="brand-link">
              <span className="brand-mark">
                <BrandMarkIcon size={20} />
              </span>
              <span className="brand-text">
                <span className="brand-name">ISL Translator</span>
                <span className="brand-subtitle">Indian Sign Language &rarr; Text</span>
              </span>
            </Link>
            <p className="footer-description">
              Accessible browser-based workspace for translating Indian Sign Language into clear,
              readable text.
            </p>
            <Link to="/translator" className="footer-cta-link">
              <span>Launch Live Translator</span>
              <ArrowRightIcon size={15} />
            </Link>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="footer-heading">Navigation</h2>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/translator">Live Translator</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="footer-heading">User Guide</h2>
            <ul className="footer-links">
              <li><Link to="/how-it-works#interactive">Interactive Signing Guide</Link></li>
              <li><Link to="/how-it-works#guide">Step-by-Step Guide</Link></li>
              <li><Link to="/how-it-works#tips">Framing &amp; Lighting Tips</Link></li>
              <li><Link to="/how-it-works#troubleshooting">Camera Troubleshooting</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Privacy &amp; Access</h2>
            <ul className="footer-checklist">
              <li>
                <span className="footer-check-icon"><CheckIcon size={14} /></span>
                <span>Starts only with your permission</span>
              </li>
              <li>
                <span className="footer-check-icon"><CheckIcon size={14} /></span>
                <span>Camera stops immediately on exit</span>
              </li>
              <li>
                <span className="footer-check-icon"><CheckIcon size={14} /></span>
                <span>Runs directly in your browser</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {currentYear} ISL Translator. Built for accessible communication.
          </p>
          <button
            type="button"
            className="footer-top-btn"
            onClick={handleBackToTop}
          >
            Back to top &uarr;
          </button>
        </div>
      </div>
    </footer>
  );
}
