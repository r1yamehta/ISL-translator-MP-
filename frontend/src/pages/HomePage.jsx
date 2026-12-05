import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  CameraIcon,
  CaptureIcon,
  CheckIcon,
  InfoIcon,
  LayersIcon,
} from '../components/Icons';
import { HOME_OVERVIEW_STEPS } from '../data/pipelineStages';

const KEY_FEATURES = [
  {
    title: 'Instant Browser Camera',
    description:
      'Start your webcam right inside the browser with one click—no extra software or downloads needed.',
    icon: CameraIcon,
  },
  {
    title: 'Clear Frame Capture',
    description:
      'Capture a crisp snapshot of your signing posture anytime using the built-in frame capture control.',
    icon: CaptureIcon,
  },
  {
    title: 'Readable Gloss & Text',
    description:
      'Displays both key sign words (glosses) and full readable sentences side by side with one-click Copy and Clear.',
    icon: LayersIcon,
  },
  {
    title: 'Built-In Privacy Control',
    description:
      'Your camera activates only when you click Start Camera and stops immediately when you stop or leave the page.',
    icon: CheckIcon,
  },
];

function HeroVisual() {
  return (
    <figure className="hero-visual-card">
      <svg
        role="img"
        aria-label="Illustration of the Live Translator interface showing Camera Input on the left and Translation Output on the right"
        viewBox="0 0 460 280"
        width="460"
        height="280"
      >
        <rect x="0" y="0" width="460" height="280" rx="12" fill="#ffffff" stroke="#e2e8f0" />

        {/* Browser header bar */}
        <rect x="0" y="0" width="460" height="38" rx="12" fill="#f1f5f9" />
        <rect x="0" y="26" width="460" height="12" fill="#f1f5f9" />
        <circle cx="20" cy="19" r="5" fill="#cbd5e1" />
        <circle cx="36" cy="19" r="5" fill="#cbd5e1" />
        <circle cx="52" cy="19" r="5" fill="#cbd5e1" />
        <text x="74" y="23" fontSize="11" fontWeight="600" fill="#475569" fontFamily="sans-serif">
          Live Translator Workspace
        </text>

        {/* Left panel: Camera */}
        <rect x="18" y="56" width="190" height="196" rx="8" fill="#eff6ff" stroke="#bfdbfe" />
        <text x="30" y="77" fontSize="11" fontWeight="700" fill="#1e3a8a" fontFamily="sans-serif">
          Camera Input
        </text>
        <rect x="30" y="88" width="166" height="114" rx="6" fill="#0f172a" />
        <circle cx="113" cy="130" r="19" fill="none" stroke="#60a5fa" strokeWidth="2" />
        <path d="M84 176c6-16 17-24 29-24s23 8 29 24" fill="none" stroke="#60a5fa" strokeWidth="2" />
        <rect x="30" y="212" width="78" height="24" rx="5" fill="#2563eb" />
        <text x="69" y="227" fontSize="9.5" fontWeight="600" fill="#ffffff" textAnchor="middle" fontFamily="sans-serif">
          Start Camera
        </text>
        <rect x="116" y="212" width="80" height="24" rx="5" fill="#ffffff" stroke="#93c5fd" />
        <text x="156" y="227" fontSize="9.5" fontWeight="600" fill="#1e40af" textAnchor="middle" fontFamily="sans-serif">
          Capture Frame
        </text>

        {/* Arrow */}
        <line x1="214" y1="154" x2="244" y2="154" stroke="#2563eb" strokeWidth="2" />
        <polygon points="244,149 253,154 244,159" fill="#2563eb" />

        {/* Right panel: Output */}
        <rect x="256" y="56" width="186" height="196" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
        <text x="268" y="77" fontSize="11" fontWeight="700" fill="#0f172a" fontFamily="sans-serif">
          Translation Output
        </text>
        <text x="268" y="102" fontSize="9.5" fontWeight="600" fill="#64748b" fontFamily="sans-serif">
          RECOGNISED SIGN / GLOSS
        </text>
        <rect x="268" y="110" width="162" height="36" rx="5" fill="#ffffff" stroke="#e2e8f0" />
        <rect x="276" y="120" width="52" height="16" rx="3" fill="#eff6ff" stroke="#bfdbfe" />
        <text x="302" y="131" fontSize="8.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle" fontFamily="monospace">
          HELLO
        </text>
        <rect x="334" y="120" width="66" height="16" rx="3" fill="#eff6ff" stroke="#bfdbfe" />
        <text x="367" y="131" fontSize="8.5" fontWeight="700" fill="#1e3a8a" textAnchor="middle" fontFamily="monospace">
          WELCOME
        </text>

        <text x="268" y="166" fontSize="9.5" fontWeight="600" fill="#64748b" fontFamily="sans-serif">
          TRANSLATED TEXT
        </text>
        <rect x="268" y="174" width="162" height="44" rx="5" fill="#ffffff" stroke="#e2e8f0" />
        <text x="278" y="194" fontSize="10.5" fontWeight="600" fill="#0f172a" fontFamily="sans-serif">
          &ldquo;Hello, welcome!&rdquo;
        </text>
        <text x="278" y="209" fontSize="9" fill="#64748b" fontFamily="sans-serif">
          Ready to copy or clear
        </text>

        <rect x="268" y="226" width="76" height="18" rx="4" fill="#2563eb" />
        <text x="306" y="238" fontSize="9" fontWeight="600" fill="#ffffff" textAnchor="middle" fontFamily="sans-serif">
          Copy Text
        </text>
        <rect x="352" y="226" width="78" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1" />
        <text x="391" y="238" fontSize="9" fontWeight="600" fill="#334155" textAnchor="middle" fontFamily="sans-serif">
          Clear
        </text>
      </svg>
      <figcaption className="hero-visual-caption">
        Side-by-side workspace with live camera preview and easy-to-read text output.
      </figcaption>
    </figure>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <h1 className="hero-title" style={{ marginBlockStart: 0 }}>
              Breaking Communication Barriers Through Indian Sign Language
            </h1>
            <p className="hero-description">
              A clean, easy-to-use web workspace for Indian Sign Language (ISL) communication.
              Turn on your webcam, frame your signing clearly, capture frames, and read or copy
              translated text in one place.
            </p>
            <div className="hero-actions">
              <Link to="/translator" className="btn btn-primary">
                <span>Start Translating</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link to="/how-it-works" className="btn btn-secondary">
                Explore How It Works
              </Link>
            </div>
            <p className="hero-meta-note">
              <InfoIcon size={16} />
              <span>
                Works directly in your web browser &mdash; camera video stays under your control.
              </span>
            </p>
          </div>

          <HeroVisual />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Simple Workflow</span>
            <h2 className="section-title">How It Works in Four Simple Steps</h2>
            <p className="section-lead">
              Follow these four quick steps whenever you open the Live Translator.
            </p>
          </div>

          <div className="steps-grid">
            {HOME_OVERVIEW_STEPS.map((item) => (
              <article key={item.step} className="card step-card">
                <div className="step-card__top">
                  <span className="step-number">{item.step}</span>
                </div>
                <h3 className="step-card__title">{item.title}</h3>
                <p className="step-card__text">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBlockTop: 0 }}>
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Key Features</span>
            <h2 className="section-title">Built for Clarity and Everyday Usability</h2>
            <p className="section-lead">
              Every control is designed to be straightforward on desktop, tablet, and mobile
              screens.
            </p>
          </div>

          <div className="features-grid">
            {KEY_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="card feature-card">
                  <span className="feature-icon">
                    <Icon size={20} />
                  </span>
                  <h3 className="step-card__title">{feature.title}</h3>
                  <p className="step-card__text">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBlockTop: 0 }}>
        <div className="container">
          <div className="card card-padded intro-grid">
            <div>
              <span className="section-eyebrow">Why ISL Translator</span>
              <h2 className="section-title">Supporting Seamless Sign-to-Text Communication</h2>
              <p className="section-lead">
                Indian Sign Language is the primary language for millions of Deaf and
                hard-of-hearing people across India. Yet everyday spaces—from classrooms and
                clinics to customer desks—often lack accessible ways to bridge signed and written
                communication.
              </p>
              <p className="section-lead">
                ISL Translator provides a focused, distraction-free workspace where signers and
                listeners can connect using a standard device camera and clear on-screen text.
              </p>
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-surface-subtle)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
              }}
            >
              <h3 className="step-card__title">Quick Checklist Before You Begin</h3>
              <ul className="scope-list">
                <li>Use a well-lit spot with light facing you</li>
                <li>Keep both hands and your upper body inside the frame</li>
                <li>Allow camera permission when your browser asks</li>
                <li>Click Stop Camera when you finish your session</li>
              </ul>
              <div style={{ marginBlockStart: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <Link to="/translator" className="btn btn-primary">
                  Start Translating
                </Link>
                <Link to="/how-it-works" className="btn btn-subtle-blue">
                  Read User Guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
