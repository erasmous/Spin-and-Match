import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { spinWheel, getParticipant } from "../services/api";
import Wheel from "../components/Wheel";

export default function ParticipantPage() {
  const [params] = useSearchParams();
  const token = params.get("token");

  const [participant, setParticipant] = useState(null);
  const [names, setNames] = useState([]);
  const [result, setResult] = useState(null);
  const [partnerWishlist, setPartnerWishlist] = useState("");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const rafRef = useRef(null);
  const currentAngleRef = useRef(0);

  useEffect(() => {
    async function initialize() {
      try {
        if (!token) throw new Error("Invalid invitation link.");

        const data = await getParticipant(token);

        setParticipant(data);
        setNames(data.names || []);

        if (data.status === "COMPLETED" && data.partner) {
          setResult(data.partner);
          setPartnerWishlist(data.partnerWishlist || "Surprise me / Anything!");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initialize();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [token]);

  async function handleSpin() {
    if (spinning || result || !participant) return;

    setError("");
    setSpinning(true);

    let velocity = 0.5;
    const maxVelocity = 22;
    let lastTime = performance.now();

    function spinLoop(now) {
      const dt = Math.min((now - lastTime) / 16.67, 2);
      lastTime = now;

      velocity = Math.min(maxVelocity, velocity + 0.35 * dt);
      currentAngleRef.current += velocity * dt;
      setRotation(currentAngleRef.current);

      rafRef.current = requestAnimationFrame(spinLoop);
    }

    rafRef.current = requestAnimationFrame(spinLoop);

    try {
      const response = await spinWheel(token);
      const index = names.indexOf(response.partner);
      const wishlistText = response.partnerWishlist || "Surprise me / Anything!";

      if (index === -1) {
        cancelAnimationFrame(rafRef.current);
        setResult(response.partner);
        setPartnerWishlist(wishlistText);
        setSpinning(false);
        return;
      }

      const segmentAngle = 360 / names.length;
      const sliceCenterFromTop = index * segmentAngle + segmentAngle / 2;
      const desiredMod = ((360 - sliceCenterFromTop) % 360 + 360) % 360;

      const currentAngle = currentAngleRef.current;
      const currentMod = ((currentAngle % 360) + 360) % 360;
      const deltaToTarget = (desiredMod - currentMod + 360) % 360;

      const startAngle = currentAngle;
      const totalTravel = 360 * 4 + deltaToTarget;
      const decelDuration = 4200;
      const decelStart = performance.now();

      cancelAnimationFrame(rafRef.current);

      function decelerateLoop(now) {
        const elapsed = now - decelStart;
        const t = Math.min(elapsed / decelDuration, 1);

        const easeOut = 1 - Math.pow(1 - t, 4);
        const nextAngle = startAngle + totalTravel * easeOut;

        currentAngleRef.current = nextAngle;
        setRotation(nextAngle);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(decelerateLoop);
        } else {
          setTimeout(() => {
            setResult(response.partner);
            setPartnerWishlist(wishlistText);
            setSpinning(false);
          }, 600);
        }
      }

      rafRef.current = requestAnimationFrame(decelerateLoop);
    } catch (err) {
      cancelAnimationFrame(rafRef.current);
      setError(err.message);
      setSpinning(false);
    }
  }

  if (loading) {
    return <main className="center-screen">🎄 Loading your party invitation...</main>;
  }

  if (error && !participant) {
    return (
      <main className="center-screen">
        <h2>Invalid invitation</h2>
        <p>{error}</p>
      </main>
    );
  }

  return (
    <main className="participant-page">
      <header className="app-header">
        <div className="event-ribbon">🎄 JADE VILLAS FRIENDS 🎄</div>
        <h1>ALL BOYS YEAR END PARTY</h1>
        <p>Exchange Gift Roulette • Dec 19, 2026 • Tatay Kap Kubo</p>
      </header>

      <section className="participant-card">
        <p className="eyebrow">🎅 WELCOME TO THE DRAW</p>

        <h2>{participant.name}</h2>

        {result ? (
          <div className="result-card">
            <div className="gift-badge">🎁 YOUR EXCHANGE GIFT RECIPIENT</div>
            <h1>{result}</h1>

            <div className="wishlist-box">
              <span className="wishlist-label">✨ WISHLIST GIFT</span>
              <p className="wishlist-text">“{partnerWishlist}”</p>
            </div>

            <p className="gift-reminder">
              Gift Budget: <strong>Php 500</strong> • See you at Tatay Kap Kubo (Blk 18) on Dec 19!
            </p>
            <p className="recorded-note">
              🤫 Keep it a secret! Your draw has been recorded.
            </p>
          </div>
        ) : (
          <>
            <p className="instruction">
              Spin the wheel to randomly pick who you’ll be giving your <strong>Php 500 Exchange Gift</strong> to!
            </p>

            <Wheel names={names} rotation={rotation} />

            <button
              className="spin-button"
              onClick={handleSpin}
              disabled={spinning || names.length < 2}
            >
              {spinning ? "🎄 SPINNING..." : "🎁 SPIN FOR EXCHANGE GIFT"}
            </button>

            {error && <p className="error">{error}</p>}
          </>
        )}
      </section>
    </main>
  );
}