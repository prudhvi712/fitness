const { useState: useClassesState, useEffect: useClassesEffect } = React;

const CLASS_IMAGES = {
  1: "https://images.pexels.com/photos/3837781/pexels-photo-3837781.jpeg?auto=compress&cs=tinysrgb&w=600",
  2: "https://images.pexels.com/photos/3823063/pexels-photo-3823063.jpeg?auto=compress&cs=tinysrgb&w=600",
  3: "https://images.pexels.com/photos/799165/pexels-photo-799165.jpeg?auto=compress&cs=tinysrgb&w=600",
};

function ClassesPage({ token }) {
  const [classes, setClasses] = useClassesState([]);
  const [loading, setLoading] = useClassesState(true);
  const [error, setError] = useClassesState("");
  const [notice, setNotice] = useClassesState("");

  useClassesEffect(() => {
    async function load() {
      setError("");
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/classes`, {
          headers: {
            "X-User-Token": token,
          },
        });
        if (!res.ok) throw new Error("Failed to load classes");
        const data = await res.json();
        setClasses(data);
      } catch (err) {
        setError(err.message || "Could not fetch classes");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  async function toggleBooking(classId, currentlyBooked) {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/classes/${classId}/book`, {
        method: currentlyBooked ? "DELETE" : "POST",
        headers: {
          "X-User-Token": token,
        },
      });
      if (!res.ok) throw new Error("Could not update booking");
      const updated = await res.json();
      setClasses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));

      // Store booking activity in Firestore if available
      if (window.firebaseDb && window.firebaseDb.collection) {
        try {
          await window.firebaseDb.collection("classBookings").add({
            userEmail: token,
            classId: updated.id,
            title: updated.title,
            instructor: updated.instructor,
            level: updated.level,
            schedule: updated.schedule,
            booked: !currentlyBooked,
            createdAt: new Date().toISOString(),
          });
        } catch (firebaseErr) {
          console.error("Failed to write class booking to Firebase:", firebaseErr);
        }
      }

      const msg = currentlyBooked
        ? `Cancelled booking for "${updated.title}".`
        : `Booked "${updated.title}" successfully.`;
      setNotice(msg);
      setTimeout(() => setNotice(""), 4000);
    } catch (err) {
      setError(err.message || "Could not update booking");
    }
  }

  return (
    <div className="card">
      <h2>Classes</h2>
      <p className="muted">
        Browse a few example classes and book your next workout.
      </p>
      {notice && (
        <div
          style={{
            marginTop: 10,
            marginBottom: 6,
            padding: "8px 10px",
            borderRadius: 8,
            fontSize: 13,
            background: "rgba(34,197,94,0.12)",
            border: "1px solid rgba(34,197,94,0.5)",
            color: "#bbf7d0",
          }}
        >
          {notice}
        </div>
      )}
      {loading ? (
        <p className="muted" style={{ marginTop: 16 }}>
          Loading classes…
        </p>
      ) : error ? (
        <p style={{ color: "#fca5a5", marginTop: 16 }}>{error}</p>
      ) : (
        <div className="classes-grid" style={{ marginTop: 14 }}>
          {classes.map((c) => (
            <div key={c.id} className="class-card">
              <div style={{ marginBottom: 10 }}>
                <img
                  src={CLASS_IMAGES[c.id] || CLASS_IMAGES[1]}
                  alt={c.title}
                  style={{
                    width: "100%",
                    borderRadius: 10,
                    height: 120,
                    objectFit: "cover",
                  }}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{c.title}</strong>
                <span className="chip">{c.level}</span>
              </div>
              <div className="muted" style={{ marginTop: 4 }}>
                Coach {c.instructor}
              </div>
              <div style={{ marginTop: 6 }}>{c.schedule}</div>
              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="primary"
                  style={{
                    padding: "4px 10px",
                    fontSize: 12,
                    background: c.booked
                      ? "linear-gradient(135deg, #4ade80, #22c55e)"
                      : undefined,
                  }}
                  onClick={() => toggleBooking(c.id, c.booked)}
                >
                  {c.booked ? "Booked" : "Book class"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

