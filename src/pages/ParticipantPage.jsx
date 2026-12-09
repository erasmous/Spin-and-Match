
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { spinWheel, getParticipant } from "../services/api";
import Wheel from "../components/Wheel";

export default function ParticipantPage() {
  const [params] = useSearchParams();
  const token = params.get("token");

  const [participant, setParticipant] = useState(null);
  const [names, setNames] = useState([]);
  const [result, setResult] = useState(null);
  const [rotation, setRotation] = useState(0);

  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState("");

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
  }, [token]);

  async function handleSpin() {
    if (spinning || result || !participant) return;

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
      const targetAngle = 270 - (
        index * segmentAngle + segmentAngle / 2 - 90
      );

      setResult(response.partner);

      setRotation(
        rotation + 1800 + targetAngle
      );

    } catch (err) {
      setError(err.message);
      setSpinning(false);
    }
  }

  function handleTransitionEnd() {
    if (spinning && result) {
      setSpinning(false);
    }
  }

  if (loading) {
    return <main className="center-screen">Loading your invitation...</main>;
  }

  if (error && !participant) {
    return <main className="center-screen">
      <h2>Invalid invitation</h2>
      <p>{error}</p>
    </main>;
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
