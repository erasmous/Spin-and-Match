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
  const [pendingResult, setPendingResult] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [phase, setPhase] = useState("idle"); // "idle" | "windup" | "landing"

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fallbackTimerRef = useRef(null);
  const isSpinning = phase !== "idle";

  useEffect(() => {
    async function initialize() {
      try {
        if (!token) throw new Error("Invalid invitation link.");

        const data = await getParticipant(token);

        setParticipant(data);
        setNames(data.names || []);

        if (data.status === "COMPLETED" && data.partner) {
          setResult(data.partner);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initialize();

    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, [token]);

  async function handleSpin() {
    if (isSpinning || result || pendingResult || !participant) return;

    setError("");

    // 1. Start spinning immediately on click (slow -> fast wind-up)
    const windupTarget = rotation + 720;
    setPhase("windup");
    requestAnimationFrame(() => {
      setRotation(windupTarget);
    });

    try {
      // 2. Fetch the assigned partner while the wheel is already accelerating
      const response = await spinWheel(token);
      const index = names.indexOf(response.partner);

      if (index === -1) {
        setResult(response.partner);
        setPhase("idle");
        return;
      }

      const segmentAngle = 360 / names.length;
      const sliceCenterFromTop = index * segmentAngle + segmentAngle / 2;
      const targetAngle = (360 - sliceCenterFromTop) % 360;

      // Always spin forward from windupTarget + 6 full rotations (2160 deg)
      const baseTurns = Math.ceil(windupTarget / 360) * 360 + 2160;
      const finalRotation = baseTurns + targetAngle;

      setPendingResult(response.partner);
      setPhase("landing");

      requestAnimationFrame(() => {
        setRotation(finalRotation);
      });

      // Fallback timer in case onTransitionEnd does not fire
      fallbackTimerRef.current = setTimeout(() => {
        setResult(response.partner);
        setPendingResult(null);
        setPhase("idle");
      }, 5000);
    } catch (err) {
      setError(err.message);
      setPhase("idle");
      setRotation(0);
    }
  }

  function handleTransitionEnd(e) {
    if (e.propertyName !== "transform") return;

    // Only finish when the final landing phase completes
    if (phase === "landing" && pendingResult) {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      setResult(pendingResult);
      setPendingResult(null);
      setPhase("idle");
    }
  }

  if (loading) {
    return <main className="center-screen">Loading your invitation...</main>;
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
        <h1>SPIN & MATCH</h1>
        <p>The perfect match awaits!</p>
      </header>

      <section className="participant-card">
        <p className="eyebrow">WELCOME PARTICIPANT</p>

        <h2>{participant.name}</h2>

        {result ? (
          <div className="result-card">
            <p>YOUR MATCH IS</p>
            <h1>{result}</h1>
            <p>Your result has been recorded successfully.</p>
          </div>
        ) : (
          <>
            <p className="instruction">
              Ready to discover your partner?
            </p>

            <Wheel
              names={names}
              rotation={rotation}
              phase={phase}
              onTransitionEnd={handleTransitionEnd}
            />

            <button
              className="spin-button"
              onClick={handleSpin}
              disabled={isSpinning || names.length < 2}
            >
              {isSpinning ? "SPINNING..." : "SPIN THE WHEEL"}
            </button>

            {error && <p className="error">{error}</p>}
          </>
        )}
      </section>
    </main>
  );
}