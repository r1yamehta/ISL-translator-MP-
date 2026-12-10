import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import HowItWorksPage from './pages/HowItWorksPage';
import LiveTranslatorPage from './pages/LiveTranslatorPage';
import SigningGuidePage from './pages/SigningGuidePage';

function NotFoundPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="card empty-state-card">
          <h1 className="page-title">Page Not Found</h1>
          <p className="section-lead">
            The page you requested could not be found.
          </p>
          <div className="hero-actions" style={{ marginBlockStart: '0.5rem' }}>
            <Link to="/" className="btn btn-primary">
              Return Home
            </Link>
            <Link to="/translator" className="btn btn-secondary">
              Open Live Translator
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/translator" element={<LiveTranslatorPage />} />
          <Route path="/signing-guide" element={<SigningGuidePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
