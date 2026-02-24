function AboutPage() {
  return (
    <div className="card">
      <h2>🌟 About the Application</h2>
      <p>
        <strong>Take It Direct</strong> is a smart fitness tracking web
        application designed to help you monitor daily activities, stay
        consistent with your goals, and improve overall health.
      </p>
      <p className="muted">
        The platform lets you log workouts, track calories burned, enroll in
        fitness classes, and (in the future) receive AI-powered workout
        recommendations tailored to your progress.
      </p>
      <h3 style={{ marginTop: 18, marginBottom: 6 }}>🎯 Our Mission</h3>
      <p className="muted">
        Our mission is to make fitness tracking simple, motivating, and
        personalized. We aim to help you:
      </p>
      <ul className="muted" style={{ paddingLeft: 20, marginTop: 4 }}>
        <li>Stay consistent with your fitness routine</li>
        <li>Track daily workout performance</li>
        <li>Monitor calorie burn and long‑term progress</li>
        <li>Join structured fitness classes that fit your schedule</li>
        <li>Receive intelligent workout suggestions as you grow</li>
      </ul>
    </div>
  );
}

