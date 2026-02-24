function Landing({ onSignedIn }) {
  function handleScrollToEmail() {
    const el = document.getElementById("email-input");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus();
    }
  }

  return (
    <div className="landing-hero">
      <div>
        <div className="hero-eyebrow">Strength program</div>
        <h1 className="hero-title">
          Get Fit,
          <br />
          Get Strong,
          <br />
          Get Healthy!
        </h1>
        <p className="hero-subtitle">
          Welcome to our fitness training program designed to help you achieve
          your fitness goals and transform your body and mind.
        </p>
        <div className="hero-buttons">
          <button className="primary" type="button" onClick={handleScrollToEmail}>
            Start Now!
          </button>
          <button className="btn-ghost" type="button">
            Download App
          </button>
        </div>
      </div>
      <div className="hero-right">
        <div className="hero-grid-top">
          <div className="hero-stat">
            <div className="hero-stat-title">Experienced Trainers</div>
            <div className="hero-stat-value">100+ members guided</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-title">Repetition During</div>
            <div className="hero-stat-value">20 minute sessions</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-title">Daily Calories</div>
            <div className="hero-card-calories" />
          </div>
        </div>
        <div className="signin-wrapper">
          <SignIn onSignedIn={onSignedIn} />
        </div>
      </div>
    </div>
  );
}

