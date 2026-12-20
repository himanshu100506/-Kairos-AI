import './App.css'
import Brand from './components/Brand.jsx'

function LandingPage() {
  return (
    <main className="landing">
      <header className="site-header">
        <Brand />
        <span className="header-note">Free. Private. Ready when you are.</span>
        <a className="button button-dark header-cta" href="/builder">Make my resume <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <p className="hero-kicker"><span className="status-dot" /> A resume builder with a point of view</p>
          <h1>Make a resume<br />they <span>remember.</span></h1>
          <p className="hero-description">
            Your next opportunity deserves more than another template. Build a clear,
            confident resume, see every change as it happens, and take it with you as a PDF.
          </p>
          <div className="hero-actions">
            <a className="button button-yellow hero-cta" href="/builder">Start building <span aria-hidden="true">→</span></a>
            <span className="no-signup">No account. No catch.</span>
          </div>
          <p className="privacy-note"><span aria-hidden="true">✳</span> Your data never leaves your browser.</p>
        </div>
        <div className="hero-art" aria-label="Preview of a professionally formatted resume">
          <span className="art-sticker">Your next<br />chapter starts here</span>
          <span className="art-spark art-spark-one" aria-hidden="true">✳</span>
          <span className="art-spark art-spark-two" aria-hidden="true">+</span>
          <div className="resume-card">
            <div className="resume-card-topline"><span>Resume / 01</span><span>Live</span></div>
            <div className="resume-card-heading">
              <strong>Jordan Davis</strong>
              <small>Product designer</small>
            </div>
            <div className="resume-rule" />
            <div className="resume-card-content">
              <b>Experience</b>
              <span className="line long" /><span className="line medium" /><span className="line short" />
              <b>Education</b>
              <span className="line long" /><span className="line short" />
              <b>Skills</b>
              <span className="line medium" />
            </div>
          </div>
          <span className="art-caption">A little structure. A lot of you.</span>
        </div>
      </section>

      <section className="benefits" aria-label="Resume builder benefits">
        <article className="benefit-card benefit-yellow"><span className="benefit-number">01</span><h2>Make it yours.</h2><p>Write your story in focused sections with a live preview beside you.</p></article>
        <article className="benefit-card benefit-white"><span className="benefit-number">02</span><h2>Keep it clear.</h2><p>Choose an ATS-friendly layout that lets your experience do the talking.</p></article>
        <article className="benefit-card benefit-red"><span className="benefit-number">03</span><h2>Keep it private.</h2><p>Your information stays in this browser. No signup and no uploads.</p></article>
      </section>

      <section className="faq-section">
        <div className="faq-heading"><p className="faq-kicker">The short version</p><h2>Good questions.<br />Straight answers.</h2></div>
        <div className="faq-list">
          <details><summary>Is Kairos AI free to use?</summary><p>Yes. Every feature is available without a signup, subscription, or paywall.</p></details>
          <details><summary>Where does my resume data go?</summary><p>Your resume is saved in your browser's local storage on this device. It is not sent to a server.</p></details>
          <details><summary>Can I download my resume as a PDF?</summary><p>Yes. Choose “Download PDF” in the builder and use your browser's print dialog to save the A4 document.</p></details>
        </div>
      </section>
      <footer className="site-footer"><Brand /><span>Good luck out there.</span><a href="/builder">Make a resume <span aria-hidden="true">↗</span></a></footer>
    </main>
  )
}

export default function App() {
  return <LandingPage />
}
