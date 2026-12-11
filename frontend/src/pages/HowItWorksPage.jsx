import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertIcon,
  ArrowRightIcon,
  CameraIcon,
  CheckIcon,
  InfoIcon,
} from '../components/Icons';
import SigningSpaceExplorer from '../components/SigningSpaceExplorer';
import {
  SIGNING_TIPS,
  TROUBLESHOOTING_ITEMS,
  USER_MANUAL_STEPS,
} from '../data/pipelineStages';

const MANUAL_HASHES = new Set(['#guide', '#tips', '#output-guide', '#troubleshooting']);

export default function HowItWorksPage() {
  const { hash } = useLocation();
  const [activeSection, setActiveSection] = useState(() =>
    MANUAL_HASHES.has(hash) ? 'manual' : 'interactive'
  );

  useEffect(() => {
    if (!hash) return;
    if (MANUAL_HASHES.has(hash)) {
      setActiveSection('manual');
      requestAnimationFrame(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else if (hash === '#interactive') {
      setActiveSection('interactive');
    }
  }, [hash]);

  return (
    <>
      <div className="page-hero-band">
        <div className="container">
          <span className="section-eyebrow">Guide &amp; Manual</span>
          <h1 className="page-title">How It Works &amp; Signing Guide</h1>
          <p className="page-lead">
            Explore how your hands, posture, and facial expressions work on camera, or follow the
            step-by-step manual to run the Live Translator.
          </p>

          <div
            className="page-switcher-tabs"
            role="tablist"
            aria-label="How It Works sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'interactive'}
              className={`explorer-tab-btn ${activeSection === 'interactive' ? 'is-active' : ''}`}
              onClick={() => setActiveSection('interactive')}
            >
              Interactive Signing Guide
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'manual'}
              className={`explorer-tab-btn ${activeSection === 'manual' ? 'is-active' : ''}`}
              onClick={() => setActiveSection('manual')}
            >
              Step-by-Step Manual
            </button>
          </div>
        </div>
      </div>

      {activeSection === 'interactive' ? (
        <section className="section" role="tabpanel" aria-label="Interactive Signing Guide">
          <div className="container">
            <SigningSpaceExplorer />
          </div>
        </section>
      ) : (
        <div role="tabpanel" aria-label="Step-by-Step Manual">
          <section id="guide" className="section" style={{ scrollMarginTop: '4.75rem' }}>
            <div className="container">
              <div className="section-header">
                <span className="section-eyebrow">Step-by-Step Guide</span>
                <h2 className="section-title">Using the Live Translator</h2>
                <p className="section-lead">
                  Follow these steps each time you start a session.
                </p>
              </div>

              <div className="stage-grid">
                {USER_MANUAL_STEPS.map((step) => (
                  <article key={step.number} className="card stage-card">
                    <div className="stage-card__header">
                      <span className="step-number">0{step.number}</span>
                    </div>
                    <h3 className="stage-card__title">{step.title}</h3>
                    <p className="stage-card__desc">{step.summary}</p>
                    <p className="stage-card__detail">{step.details}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="tips" className="section" style={{ paddingBlockTop: 0, scrollMarginTop: '4.75rem' }}>
            <div className="container">
              <div className="section-header">
                <span className="section-eyebrow">Best Practices</span>
                <h2 className="section-title">Tips for Clear Camera Framing</h2>
                <p className="section-lead">
                  A clear video view helps ensure your signs are easy to see and capture.
                </p>
              </div>

              <div className="features-grid">
                {SIGNING_TIPS.map((tip) => (
                  <article key={tip.title} className="card feature-card">
                    <span className="feature-icon">
                      <CheckIcon size={20} />
                    </span>
                    <h3 className="step-card__title">{tip.title}</h3>
                    <p className="step-card__text">{tip.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="section" style={{ paddingBlockTop: 0 }}>
            <div className="container">
              <div className="about-grid about-grid--two">
                <article id="output-guide" className="card about-card" style={{ scrollMarginTop: '4.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <InfoIcon size={20} />
                    <h2>Understanding the Output Panel</h2>
                  </div>
                  <ul className="about-list">
                    <li>
                      <strong>Prediction:</strong> Shows one candidate letter and model scores, which are not calibrated probabilities.
                    </li>
                    <li>
                      <strong>Confirm or correct:</strong> Explicitly choose each letter before it is added to your word.
                    </li>
                    <li>
                      <strong>Copy Text:</strong> Copy your assembled letters to the clipboard.
                    </li>
                    <li>
                      <strong>Clear Word:</strong> Removes the confirmed letters so you can start fresh.
                    </li>
                    <li>
                      <strong>Retry Recording:</strong> Discards the current attempt without changing confirmed letters.
                    </li>
                  </ul>
                </article>

                <article id="troubleshooting" className="card about-card" style={{ scrollMarginTop: '4.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertIcon size={20} />
                    <h2>Camera Troubleshooting</h2>
                  </div>
                  <ul className="about-list">
                    {TROUBLESHOOTING_ITEMS.map((item) => (
                      <li key={item.issue}>
                        <strong>{item.issue}:</strong> {item.solution}
                      </li>
                    ))}
                  </ul>
                </article>
              </div>

              <div className="card card-padded" style={{ marginBlockStart: '1.5rem' }}>
                <div className="intro-grid">
                  <div>
                    <h2 className="section-title">Ready to Try It?</h2>
                    <p className="section-lead">
                      Switch back to the Interactive Signing Guide to check your posture, or open
                      the Live Translator right away.
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                    <Link to="/translator" className="btn btn-primary">
                      <CameraIcon size={18} />
                      <span>Open Live Translator</span>
                      <ArrowRightIcon size={16} />
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setActiveSection('interactive');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      Interactive Signing Guide
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
