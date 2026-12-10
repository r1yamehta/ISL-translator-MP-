import SigningSpaceExplorer from '../components/SigningSpaceExplorer';

export default function SigningGuidePage() {
  return (
    <>
      <div className="page-hero-band">
        <div className="container">
          <span className="section-eyebrow">For Signers</span>
          <h1 className="page-title">Signing Space &amp; Framing Guide</h1>
          <p className="page-lead">
            See how your hands, wrists, chest area, and facial expressions work together on camera
            so every sign stays clear and easy to understand.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <SigningSpaceExplorer />
        </div>
      </section>
    </>
  );
}
