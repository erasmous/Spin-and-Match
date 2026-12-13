import { useEffect, useState } from "react";
import { getAdminResults } from "../services/api";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  async function refresh() {
    try {
      const result = await getAdminResults(password);
      setData(result);
      setError("");
    } catch (err) {
      setError(err.message);
      setAuthenticated(false);
    }
  }

  async function login(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await getAdminResults(password);
      setData(result);
      setError("");
      setAuthenticated(true);
    } catch (err) {
      setError(err.message);
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }

  function handleCopyLink(id, link) {
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  useEffect(() => {
    if (!authenticated) return;

    const timer = setInterval(refresh, 10000);

    return () => clearInterval(timer);
  }, [authenticated, password]);

  if (!authenticated) {
    return (
      <main className="center-screen">
        <form className="admin-login" onSubmit={login}>
          <div className="event-ribbon">🎄 JADE VILLAS FRIENDS 🎄</div>
          <h1>Organizer Dashboard</h1>

          <input
            type="password"
            placeholder="Admin password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button disabled={loading}>
            {loading ? "VERIFYING..." : "ENTER DASHBOARD"}
          </button>

          {error && <p className="error">{error}</p>}
        </form>
      </main>
    );
  }

  const participants = data?.participants || [];

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="event-ribbon">🎄 ALL BOYS YEAR END PARTY 🎄</div>
        <h1>Exchange Gift Draw Monitor</h1>
        <p>Jade Villas Friends • Dec 19, 2026</p>
      </header>

      {data && (
        <>
          <section className="stats-grid">
            <div className="stat-card">
              <span>Registered Boys</span>
              <h2>{data.totalParticipants}</h2>
            </div>

            <div className="stat-card">
              <span>Completed Spins</span>
              <h2>{data.completed}</h2>
            </div>

            <div className="stat-card">
              <span>Not Yet Spun</span>
              <h2>{data.pending}</h2>
            </div>
          </section>

          {/* Registered Participants Directory */}
          <section className="results-section" style={{ marginBottom: "28px" }}>
            <div className="results-header">
              <h2>📋 Registered Participants ({participants.length})</h2>
              <button onClick={refresh}>Refresh</button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Participant Name</th>
                    <th>Wishlist Gift</th>
                    <th>Status</th>
                    <th>Assigned Partner</th>
                    <th>Invitation Link</th>
                  </tr>
                </thead>

                <tbody>
                  {participants.map((person, index) => (
                    <tr key={person.id || index}>
                      <td>{index + 1}</td>
                      <td>
                        <strong>{person.name}</strong>
                      </td>
                      <td className="wishlist-cell">{person.wishlist}</td>
                      <td>
                        <span
                          className={`status-badge status-${person.status.toLowerCase()}`}
                        >
                          {person.status}
                        </span>
                      </td>
                      <td className="partner-cell">
                        {person.assignedPartnerName}
                      </td>
                      <td>
                        {person.accessLink ? (
                          <div className="link-actions">
                            <button
                              type="button"
                              className="copy-link-btn"
                              onClick={() =>
                                handleCopyLink(person.id, person.accessLink)
                              }
                            >
                              {copiedId === person.id ? "✓ Copied" : "Copy Link"}
                            </button>
                            <a
                              href={person.accessLink}
                              target="_blank"
                              rel="noreferrer"
                              className="open-link-anchor"
                            >
                              Open ↗
                            </a>
                          </div>
                        ) : (
                          <span className="muted-text">No link</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {participants.length === 0 && (
                    <tr>
                      <td colSpan="6">No participants registered yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Completed Spin Logs */}
          <section className="results-section">
            <div className="results-header">
              <h2>🎁 Completed Exchange Gift Pairings</h2>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Giver (Spinner)</th>
                    <th>Recipient (Drawn Partner)</th>
                    <th>Wishlist Gift</th>
                  </tr>
                </thead>

                <tbody>
                  {data.results.map((item, index) => (
                    <tr key={index}>
                      <td>
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                      <td>{item.spinner}</td>
                      <td className="partner-cell">{item.partner}</td>
                      <td className="wishlist-cell">
                        {item.partnerWishlist || "Surprise me / Anything!"}
                      </td>
                    </tr>
                  ))}

                  {data.results.length === 0 && (
                    <tr>
                      <td colSpan="4">No spins recorded yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}