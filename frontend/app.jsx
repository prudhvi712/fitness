const { useState, useEffect } = React;

function AppShell() {
  const [page, setPage] = useState("activity");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("fitness_token");
    const name = localStorage.getItem("fitness_name");
    const email = localStorage.getItem("fitness_email");
    if (token && email) setUser({ token, name, email });
  }, []);

  function handleSignOut() {
    localStorage.removeItem("fitness_token");
    localStorage.removeItem("fitness_name");
    localStorage.removeItem("fitness_email");
    setUser(null);
  }

  const isAuthed = !!user;

  return (
    <div className="app-shell">
      <header className={isAuthed ? "" : "landing-header"}>
        <div className="brand">
          <span className="brand-dot" />
          <span>StrengthMax</span>
        </div>
        {isAuthed ? (
          <>
            <nav>
              <button
                className={page === "activity" ? "active" : ""}
                onClick={() => setPage("activity")}
              >
                Daily
              </button>
              <button
                className={page === "classes" ? "active" : ""}
                onClick={() => setPage("classes")}
              >
                Classes
              </button>
              <button
                className={page === "about" ? "active" : ""}
                onClick={() => setPage("about")}
              >
                About
              </button>
            </nav>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="muted">
                Hi, <strong>{user.name || user.email}</strong>
              </span>
              <button onClick={handleSignOut} className="primary">
                Sign out
              </button>
            </div>
          </>
        ) : (
          <nav>
            <button className="active" type="button">
              Home
            </button>
            <button type="button">Service</button>
            <button type="button">Pricing</button>
            <button type="button">Why Us</button>
            <button type="button">Our Work</button>
          </nav>
        )}
      </header>
      <main>
        {!isAuthed ? (
          <Landing onSignedIn={setUser} />
        ) : page === "activity" ? (
          <DailyActivity token={user.token} />
        ) : page === "classes" ? (
          <ClassesPage token={user.token} />
        ) : (
          <AboutPage />
        )}
      </main>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<AppShell />);

