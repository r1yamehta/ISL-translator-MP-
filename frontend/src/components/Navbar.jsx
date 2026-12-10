import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandMarkIcon, CloseIcon, MenuIcon } from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/translator', label: 'Live Translator' },
  { to: '/signing-guide', label: 'Signing Guide' },
  { to: '/how-it-works', label: 'How It Works' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    }

    function handlePointerDown(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand-link">
          <span className="brand-mark">
            <BrandMarkIcon size={20} />
          </span>
          <span className="brand-text">
            <span className="brand-name">ISL Translator</span>
            <span className="brand-subtitle">Indian Sign Language &rarr; Text</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Primary" ref={navRef}>
          <button
            ref={toggleBtnRef}
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </button>

          <ul
            id="primary-navigation"
            className={`nav-list ${menuOpen ? 'is-open' : ''}`}
          >
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className="nav-link"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
