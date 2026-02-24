const { useState: useDailyState, useEffect: useDailyEffect } = React;

function DailyActivity({ token }) {
  const [items, setItems] = useDailyState([]);
  const [form, setForm] = useDailyState({
    date: new Date().toISOString().slice(0, 10),
    type: "Walk",
    duration_minutes: 30,
    calories: 200,
    steps: 5000,
  });
  const [loading, setLoading] = useDailyState(true);
  const [saving, setSaving] = useDailyState(false);
  const [error, setError] = useDailyState("");

  async function fetchActivities() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/activities`, {
        headers: { "X-User-Token": token },
      });
      if (!res.ok) throw new Error("Failed to load activities");
      const data = await res.json();
      setItems(data);
    } catch (err) {
      setError(err.message || "Could not fetch activities");
    } finally {
      setLoading(false);
    }
  }

  useDailyEffect(() => {
    fetchActivities();
  }, [token]);

  async function handleAdd(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
    const payload = {
      ...form,
      duration_minutes: Number(form.duration_minutes),
      calories: Number(form.calories),
      steps: form.steps ? Number(form.steps) : null,
    };

    const res = await fetch(`${API_BASE}/activities`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-Token": token,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Could not save activity");
    const created = await res.json();
    setItems((prev) => [...prev, created]);

    // Also persist a copy in Firebase Firestore if available
    if (window.firebaseDb && window.firebaseDb.collection) {
      try {
        await window.firebaseDb.collection("dailyActivities").add({
          ...payload,
          userEmail: token,
          backendId: created.id,
          createdAt: new Date().toISOString(),
        });
      } catch (firebaseErr) {
        console.error("Failed to write to Firebase:", firebaseErr);
      }
    }
    } catch (err) {
      setError(err.message || "Could not save activity");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card">
      <h2>Daily activity</h2>
      <p className="muted">
        Log your workouts and see a simple history of your recent activity.
      </p>

      <form onSubmit={handleAdd}>
        <label>
          Date
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </label>
        <label>
          Activity type
          <input
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            placeholder="Run, Yoga, Strength..."
          />
        </label>
        <label>
          Duration (minutes)
          <input
            type="number"
            value={form.duration_minutes}
            onChange={(e) =>
              setForm({ ...form, duration_minutes: e.target.value })
            }
          />
        </label>
        <label>
          Calories
          <input
            type="number"
            value={form.calories}
            onChange={(e) => setForm({ ...form, calories: e.target.value })}
          />
        </label>
        <label>
          Steps
          <input
            type="number"
            value={form.steps}
            onChange={(e) => setForm({ ...form, steps: e.target.value })}
          />
        </label>
        {error && (
          <div style={{ color: "#fca5a5", fontSize: 13, marginBottom: 4 }}>
            {error}
          </div>
        )}
        <button className="primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Add activity"}
        </button>
      </form>

      {loading ? (
        <p className="muted" style={{ marginTop: 16 }}>
          Loading activities…
        </p>
      ) : items.length === 0 ? (
        <p className="muted" style={{ marginTop: 16 }}>
          No activity logged yet. Add your first workout above.
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Duration</th>
              <th>Calories</th>
              <th>Steps</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id}>
                <td>{a.date}</td>
                <td>{a.type}</td>
                <td>{a.duration_minutes} min</td>
                <td>{a.calories}</td>
                <td>{a.steps ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

