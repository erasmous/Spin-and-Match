import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <main className="home-page">
      <div className="home-content">
        <div className="event-ribbon">🎄 JADE VILLAS FRIENDS 🎄</div>

        <div className="home-icon">🎁</div>

        <h1>
          All Boys Year End Party
          <span>Exchange Gift Draw</span>
        </h1>

        <p className="home-subtitle">
          One spin. One secret recipient. Walwalan & Christmas celebration!
        </p>

        <div className="event-meta-pills">
          <span>📅 Dec 19, 2026 • 3PM Onwards</span>
          <span>📍 Tatay Kap Kubo, Blk 18</span>
          <span>🎁 Exchange Gift: Php 500</span>
        </div>

        <div className="home-instructions">
          <h3>🎅 How the Exchange Gift Draw Works</h3>

          <p>1. Open your personal invitation link sent to you.</p>
          <p>2. Spin the wheel to randomly draw your exchange gift recipient.</p>
          <p>3. Keep your drawn partner secret & prepare a Php 500 gift!</p>
        </div>

        <p className="home-note">
          Already registered? Open your personal invitation link to spin.
        </p>

        <button
          className="admin-button"
          onClick={() => navigate("/admin")}
        >
          Organizer / Admin Dashboard
        </button>
      </div>
    </main>
  );
}