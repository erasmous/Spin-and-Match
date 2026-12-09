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

    // Phase 1: Smooth acceleration from 0 up to cruising speed (22 deg/frame)
    // Keeps spinning seamlessly until the server responds—never stops mid-spin!
    let velocity = 0.5;
    const maxVelocity = 22;
    let lastTime = performance.now();

    function spinLoop(now) {
      const dt = Math.min((now - lastTime) / 16.67, 2); // normalize to 60fps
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

      if (index === -1) {
        cancelAnimationFrame(rafRef.current);
        setResult(response.partner);
        setSpinning(false);
        return;
      }

      // Calculate exact landing angle from wherever the wheel currently is
      const segmentAngle = 360 / names.length;
      const sliceCenterFromTop = index * segmentAngle + segmentAngle / 2;
      const desiredMod = ((360 - sliceCenterFromTop) % 360 + 360) % 360;

      const currentAngle = currentAngleRef.current;
      const currentMod = ((currentAngle % 360) + 360) % 360;
      const deltaToTarget = (desiredMod - currentMod + 360) % 360;

      // Add 4 full rotations + exact delta so it decelerates smoothly to a stop
      const startAngle = currentAngle;
      const totalTravel = 360 * 4 + deltaToTarget;
      const decelDuration = 4200; // ms
      const decelStart = performance.now();

      cancelAnimationFrame(rafRef.current);

      function decelerateLoop(now) {
        const elapsed = now - decelStart;
        const t = Math.min(elapsed / decelDuration, 1);

        // Quartic ease-out: matches cruising speed at t=0, glides to a gentle stop at t=1
        const easeOut = 1 - Math.pow(1 - t, 4);
        const nextAngle = startAngle + totalTravel * easeOut;

        currentAngleRef.current = nextAngle;
        setRotation(nextAngle);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(decelerateLoop);
        } else {
          // Brief 600ms pause so the user sees the pointer resting on their match
          setTimeout(() => {
            setResult(response.partner);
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

            <Wheel names={names} rotation={rotation} />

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