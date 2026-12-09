import { useMemo } from "react";

function polarToCartesian(cx, cy, radius, angle) {
  const radians = (angle * Math.PI) / 180;

  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians)
  };
}

export default function Wheel({
  names,
  rotation,
  phase, // "idle" | "windup" | "landing"
  onTransitionEnd
}) {
  const segments = useMemo(() => {
    const count = names.length;

    return names.map((name, index) => {
      const angle = 360 / count;
      const start = -90 + index * angle;
      const end = start + angle;

      const startPoint = polarToCartesian(200, 200, 185, start);
      const endPoint = polarToCartesian(200, 200, 185, end);
      const labelPoint = polarToCartesian(
        200,
        200,
        120,
        start + angle / 2
      );

      const largeArc = angle > 180 ? 1 : 0;

      return {
        name,
        path: `M 200 200 L ${startPoint.x} ${startPoint.y}
          A 185 185 0 ${largeArc} 1 ${endPoint.x} ${endPoint.y} Z`,
        labelX: labelPoint.x,
        labelY: labelPoint.y,
        angle: start + angle / 2
      };
    });
  }, [names]);

  if (!names.length) return null;

  const fontSize = Math.max(8, Math.min(15, 120 / names.length));

  // Phase 1 (windup): accelerates immediately when clicked while API responds
  // Phase 2 (landing): hits peak speed and glides slowly onto the target slice
  const transition =
    phase === "windup"
      ? "transform 2.5s cubic-bezier(0.45, 0.05, 0.85, 0.4)"
      : phase === "landing"
      ? "transform 4.8s cubic-bezier(0.2, 0.85, 0.12, 1)"
      : "none";

  return (
    <div className="wheel-container">
      <div className="wheel-pointer" />

      <svg
        viewBox="0 0 400 400"
        className="wheel-svg"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition,
          willChange: "transform"
        }}
        onTransitionEnd={onTransitionEnd}
      >
        <circle cx="200" cy="200" r="193" fill="#17152B" />

        {segments.map((segment, index) => (
          <g key={index}>
            <path
              d={segment.path}
              fill={[
                "#7C3AED",
                "#2563EB",
                "#0891B2",
                "#059669",
                "#D97706",
                "#DB2777"
              ][index % 6]}
              stroke="#FFFFFF"
              strokeWidth="2"
            />

            <text
              x={segment.labelX}
              y={segment.labelY}
              fill="white"
              fontSize={fontSize}
              fontWeight="bold"
              textAnchor="middle"
              dominantBaseline="middle"
              transform={`rotate(${segment.angle + 90}, ${segment.labelX}, ${segment.labelY})`}
            >
              {segment.name.length > 16
                ? segment.name.substring(0, 14) + "..."
                : segment.name}
            </text>
          </g>
        ))}

        <circle cx="200" cy="200" r="25" fill="#FFFFFF" />
        <circle cx="200" cy="200" r="16" fill="#17152B" />
      </svg>
    </div>
  );
}