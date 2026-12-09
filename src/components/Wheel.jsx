import { useMemo } from "react";

function polarToCartesian(cx, cy, radius, angle) {
  const radians = (angle * Math.PI) / 180;

  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians)
  };
}

const FESTIVE_COLORS = [
  "#B91C1C", // Crimson Red
  "#15803D", // Christmas Pine Green
  "#B45309", // Warm Amber Gold
  "#991B1B", // Deep Berry Red
  "#047857", // Emerald Green
  "#C2410C"  // Festive Burnt Orange
];

export default function Wheel({ names, rotation }) {
  const segments = useMemo(() => {
    const count = names.length;

    return names.map((name, index) => {
      const angle = 360 / count;
      const start = -90 + index * angle;
      const end = start + angle;

      const startPoint = polarToCartesian(200, 200, 182, start);
      const endPoint = polarToCartesian(200, 200, 182, end);
      const labelPoint = polarToCartesian(
        200,
        200,
        118,
        start + angle / 2
      );

      const largeArc = angle > 180 ? 1 : 0;

      return {
        name,
        path: `M 200 200 L ${startPoint.x} ${startPoint.y}
          A 182 182 0 ${largeArc} 1 ${endPoint.x} ${endPoint.y} Z`,
        labelX: labelPoint.x,
        labelY: labelPoint.y,
        angle: start + angle / 2
      };
    });
  }, [names]);

  if (!names.length) return null;

  const fontSize = Math.max(8, Math.min(15, 120 / names.length));

  return (
    <div className="wheel-container">
      <div className="wheel-pointer" />

      <svg
        viewBox="0 0 400 400"
        className="wheel-svg"
        style={{
          transform: `rotate(${rotation}deg)`,
          willChange: "transform"
        }}
      >
        {/* Outer Gold & Dark Wood Rim */}
        <circle cx="200" cy="200" r="196" fill="#FACC15" />
        <circle cx="200" cy="200" r="189" fill="#23120B" />

        {segments.map((segment, index) => (
          <g key={index}>
            <path
              d={segment.path}
              fill={FESTIVE_COLORS[index % FESTIVE_COLORS.length]}
              stroke="#FDE68A"
              strokeWidth="2"
            />

            <text
              x={segment.labelX}
              y={segment.labelY}
              fill="#FFFBEB"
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

        {/* Center Gift Medallion */}
        <circle cx="200" cy="200" r="28" fill="#FACC15" />
        <circle cx="200" cy="200" r="20" fill="#991B1B" />
        <circle cx="200" cy="200" r="8" fill="#FDE68A" />
      </svg>
    </div>
  );
}