import { useEffect } from "react";
import { useKindeAuth } from "@kinde-oss/kinde-auth-react";
import "./home.css";

function Home() {
  const { login, register } = useKindeAuth();

  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.18 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-bg-orb orb-one"></div>
        <div className="hero-bg-orb orb-two"></div>
        <div className="hero-bg-orb orb-three"></div>

        <nav className="home-nav">
          <div className="brand">
            <div className="brand-icon">F</div>
            <span>FlowShare</span>
          </div>

          <div className="nav-actions">
            <button onClick={login as any} className="nav-login">
              Login
            </button>
            <button onClick={register as any} className="nav-register">
              Get Started
            </button>
          </div>
        </nav>

        <div className="hero-content">
          <div className="hero-left" data-reveal>
            <div className="hero-badge">
              <span></span>
              Real-time file sharing web app
            </div>

            <h1>
              Share ZIP files instantly with a clean, secure and real-time
              workflow.
            </h1>

            <p>
              FlowShare lets users upload ZIP files, share them with other
              registered users, receive requests instantly, accept or reject
              files, and manage file visibility from one dashboard.
            </p>

            <div className="hero-buttons">
              <button onClick={register as any} className="primary-btn">
                Create Account
              </button>

              <button onClick={login as any} className="secondary-btn">
                Login Instead
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <strong>100MB</strong>
                <span>Max ZIP upload</span>
              </div>
              <div>
                <strong>Live</strong>
                <span>Socket sharing</span>
              </div>
              <div>
                <strong>Secure</strong>
                <span>User auth</span>
              </div>
            </div>
          </div>

          <div className="hero-right" data-reveal>
            <div className="dashboard-preview">
              <div className="preview-topbar">
                <div>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <p>Dashboard</p>
              </div>

              <div className="preview-upload">
                <div className="upload-cube">
                  <i className="fa-solid fa-file-zipper"></i>
                </div>
                <div>
                  <h3>project-assets.zip</h3>
                  <p>Ready to share</p>
                </div>
              </div>

              <div className="preview-share-card floating-card-one">
                <span>To</span>
                <strong>friend@email.com</strong>
                <p>Shared instantly</p>
              </div>

              <div className="preview-request-card floating-card-two">
                <span>New Request</span>
                <strong>Accept or Reject</strong>
                <div>
                  <button>✓</button>
                  <button>×</button>
                </div>
              </div>

              <div className="preview-file-grid">
                <div></div>
                <div></div>
                <div></div>
                <div></div>
              </div>
            </div>
          </div>
        </div>

        <div className="scroll-hint">
          <span></span>
          Scroll to explore
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading" data-reveal>
          <p>Features</p>
          <h2>Built like a practical file-sharing dashboard</h2>
        </div>

        <div className="features-grid">
          <div className="feature-card" data-reveal>
            <div className="feature-icon">
              <i className="fa-solid fa-cloud-arrow-up"></i>
            </div>
            <h3>ZIP Uploads</h3>
            <p>
              Upload ZIP files directly from your dashboard and store their
              Cloudinary metadata safely in the database.
            </p>
          </div>

          <div className="feature-card" data-reveal>
            <div className="feature-icon">
              <i className="fa-solid fa-bolt"></i>
            </div>
            <h3>Real-time Sharing</h3>
            <p>
              Share files with another user and notify them instantly through
              Socket.IO without needing a page reload.
            </p>
          </div>

          <div className="feature-card" data-reveal>
            <div className="feature-icon">
              <i className="fa-solid fa-user-shield"></i>
            </div>
            <h3>Secure Login</h3>
            <p>
              Authentication keeps every user's files separate and connected to
              their own account.
            </p>
          </div>

          <div className="feature-card" data-reveal>
            <div className="feature-icon">
              <i className="fa-solid fa-toggle-on"></i>
            </div>
            <h3>Public / Private Mode</h3>
            <p>
              Users can switch their file visibility mode and control how their
              profile appears in search.
            </p>
          </div>
        </div>
      </section>

      <section className="how-section">
        <div className="section-heading" data-reveal>
          <p>How it works</p>
          <h2>A simple flow from upload to receiver approval</h2>
        </div>

        <div className="steps-wrapper">
          <div className="step-card" data-reveal>
            <span>01</span>
            <h3>Create an account</h3>
            <p>Login or register using secure authentication.</p>
          </div>

          <div className="step-card" data-reveal>
            <span>02</span>
            <h3>Upload a ZIP file</h3>
            <p>Select your ZIP file and upload it to your dashboard.</p>
          </div>

          <div className="step-card" data-reveal>
            <span>03</span>
            <h3>Share using email</h3>
            <p>Enter another registered user's email and send the file.</p>
          </div>

          <div className="step-card" data-reveal>
            <span>04</span>
            <h3>Receiver responds</h3>
            <p>The receiver can accept or reject the shared file request.</p>
          </div>
        </div>
      </section>

      <section className="showcase-section">
        <div className="showcase-card" data-reveal>
          <div>
            <p className="showcase-label">Why this project stands out</p>
            <h2>
              It is not just a file uploader — it has authentication, database
              storage, real-time events and user-to-user sharing.
            </h2>
          </div>

          <button onClick={register as any} className="primary-btn">
            Try FlowShare
          </button>
        </div>
      </section>
    </main>
  );
}

export default Home;