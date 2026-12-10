import { Link } from 'react-router-dom';
import {
  AlertIcon,
  ArrowRightIcon,
  CameraIcon,
  CheckIcon,
  InfoIcon,
} from '../components/Icons';
import {
  SIGNING_TIPS,
  TROUBLESHOOTING_ITEMS,
  USER_MANUAL_STEPS,
} from '../data/pipelineStages';

export default function HowItWorksPage() {
  return (
    <>
      <div className="page-hero-band">
        <div className="container">
          <span className="section-eyebrow">User Guide</span>
          <h1 className="page-title">How to Use ISL Translator</h1>
          <p className="page-lead">
            A quick step-by-step manual for setting up your webcam, framing your signs, and using
            the output controls.
          </p>
        </div>
      </div>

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
                  <strong>Recognised Sign / Gloss:</strong> Shows individual key sign words (for
                  example, <code>HELLO</code> or <code>THANK_YOU</code>).
                </li>
                <li>
                  <strong>Translated Text:</strong> Shows the complete, easy-to-read sentence.
                </li>
                <li>
                  <strong>Speak &amp; Copy Text:</strong> Listen to the translated sentence aloud or
                  copy it to your clipboard in one click.
                </li>
                <li>
                  <strong>Clear:</strong> Removes the captured snapshot and clears the text fields
                  so you can start fresh.
                </li>
                <li>
                  <strong>Interactive Sample Builder:</strong> Click sample sign words to preview
                  how they combine into readable English sentences.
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
                  Explore the interactive Signing Guide to check your posture, or open the Live
                  Translator right away.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                <Link to="/translator" className="btn btn-primary">
                  <CameraIcon size={18} />
                  <span>Open Live Translator</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link to="/signing-guide" className="btn btn-secondary">
                  Interactive Signing Guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
