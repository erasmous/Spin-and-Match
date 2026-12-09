
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <main className="home-page">
      <div className="home-content">
        <div className="home-logo">SPIN & MATCH</div>

        <div className="home-icon">✦</div>

        <h1>
          Discover Your
          <span> Perfect Match</span>
        </h1>

        <p>
          One spin. One surprise. One special connection.
        </p>

        <div className="home-instructions">
          <h3>How it works</h3>

          <p>1. Open your personal invitation link.</p>
          <p>2. Spin the wheel.</p>
          <p>3. Discover your assigned partner.</p>
        </div>

        <p className="home-note">
          Already have an invitation? Open your personal link
          to participate.
        </p>

        <button
          className="admin-button"
          onClick={() => navigate("/admin")}
        >
          Admin Dashboard
        </button>
      </div>
    </main>
  );
}
