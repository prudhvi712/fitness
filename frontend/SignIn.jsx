const { useState: useSignInState } = React;

function SignIn({ onSignedIn }) {
  const [email, setEmail] = useSignInState("");
  const [loading, setLoading] = useSignInState(false);
  const [error, setError] = useSignInState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email) {
      setError("Please enter your email.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || "Login failed");
      }
      const data = await res.json();
      localStorage.setItem("fitness_token", data.token);
      localStorage.setItem("fitness_name", data.name);
      localStorage.setItem("fitness_email", data.email);
      onSignedIn({ token: data.token, name: data.name, email: data.email });
    } catch (err) {
      setError(err.message || "Could not reach server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h2>Sign in</h2>
      <p className="muted">
        Enter your email. We&apos;ll take your display name directly from the
        email (before the <code>@</code>).
      </p>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            id="email-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        {error && (
          <div style={{ color: "#fca5a5", fontSize: 13, marginBottom: 4 }}>
            {error}
          </div>
        )}
        <button className="primary" type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Continue"}
        </button>
      </form>
    </div>
  );
}

