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

  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState("");

  const fallbackTimerRef = useRef(null);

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
    if (spinning || result || pendingResult || !participant) return;

    setError("");
    setSpinning(true);

    try {
      // The server determines the assigned partner.
      const response = await spinWheel(token);
      const index = names.indexOf(response.partner);

      if (index === -1) {
        setResult(response.partner);
        setSpinning(false);
        return;
      }

      const segmentAngle = 360 / names.length;
      const sliceCenterFromTop = index * segmentAngle + segmentAngle / 2;
      const targetAngle = (360 - sliceCenterFromTop) % 360;

      // Hold result until the wheel finishes rotating
      setPendingResult(response.partner);

      // Next animation frame ensures transition is active before angle updates
      requestAnimationFrame(() => {
        setRotation(1800 + targetAngle);
      });

      // Safety fallback in case onTransitionEnd doesn't fire (e.g. reduced motion)
      fallbackTimerRef.current = setTimeout(() => {
        setResult(response.partner);
        setPendingResult(null);
        setSpinning(false);
      }, 4700);
    } catch (err) {
      setError(err.message);
      setSpinning(false);
    }
  }

  function handleTransitionEnd(e) {
    if (e.propertyName !== "transform") return;

    if (spinning && pendingResult) {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      setResult(pendingResult);
      setPendingResult(null);
      setSpinning(false);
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
              spinning={spinning}
              onTransitionEnd={handleTransitionEnd}
            />

            <button
              className="spin-button"
              onClick={handleSpin}
              disabled={spinning || names.length < 2}
            >
              {spinning ? "SPINNING..." : "SPIN THE WHEEL"}
            </button>

            {error && <p className="error">{error}</p>}
          </>
        )}
      </section>
    </main>
  );
}