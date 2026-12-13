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

function wrapRadialLabel(text, maxCharsPerLine = 17, maxLines = 2) {
  const normalizedText = String(text || "").trim();
  const words = normalizedText.split(/\s+/).filter(Boolean);

  if (words.length === 1 && normalizedText.length > maxCharsPerLine) {
    return [normalizedText.slice(0, maxCharsPerLine - 2) + "..."];
  }

  const lines = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      if (word.length <= maxCharsPerLine) {
        current = word;
      } else {
        let remainder = word;
        while (remainder.length > maxCharsPerLine && lines.length < maxLines - 1) {
          lines.push(remainder.slice(0, maxCharsPerLine));
          remainder = remainder.slice(maxCharsPerLine);
        }
        current = remainder;
      }
    } else if ((current + " " + word).length <= maxCharsPerLine) {
      current += " " + word;
    } else {
      lines.push(current);
      if (word.length <= maxCharsPerLine) {
        current = word;
      } else {
        let remainder = word;
        while (remainder.length > maxCharsPerLine && lines.length < maxLines - 1) {
          lines.push(remainder.slice(0, maxCharsPerLine));
          remainder = remainder.slice(maxCharsPerLine);
        }
        current = remainder;
      }
    }
  }
  if (current) lines.push(current);

  if (lines.length <= maxLines) return lines;

  const trimmed = lines.slice(0, maxLines - 1);
  const remainder = lines.slice(maxLines - 1).join(" ");
  trimmed.push(
    remainder.length > maxCharsPerLine + 2
      ? remainder.slice(0, maxCharsPerLine) + "…"
      : remainder
  );
  return trimmed;
}

export default function Wheel({ names, rotation }) {
  const segments = useMemo(() => {
    const count = names.length;

    return names.map((name, index) => {
      const angle = 360 / count;
      const start = -90 + index * angle;
      const end = start + angle;
      const midAngle = start + angle / 2;

      const startPoint = polarToCartesian(200, 200, 182, start);
      const endPoint = polarToCartesian(200, 200, 182, end);

      // Anchor radial text at r = 112 (centered between the r=28 hub and r=182 rim)
      const labelPoint = polarToCartesian(200, 200, 112, midAngle);

      // Rotate along the spoke (midAngle, NOT midAngle + 90) and flip left-side slices
      const normalized = ((midAngle % 360) + 360) % 360;
      const isLeftSide = normalized > 90 && normalized < 270;
      const textRotation = isLeftSide ? midAngle + 180 : midAngle;

      const largeArc = angle > 180 ? 1 : 0;

      return {
        name,
        lines: wrapRadialLabel(name, 16, 2),
        path: `M 200 200 L ${startPoint.x} ${startPoint.y}
          A 182 182 0 ${largeArc} 1 ${endPoint.x} ${endPoint.y} Z`,
        labelX: labelPoint.x,
        labelY: labelPoint.y,
        textRotation
      };
    });
  }, [names]);

  if (!names.length) return null;

  // Slightly smaller font for 20+ slices so 2-line names stay inside narrow wedges
  const fontSize = Math.max(7, Math.min(12, 185 / names.length));
  const lineHeight = fontSize * 1.15;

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
        <circle cx="200" cy="200" r="196" fill="#FACC15" />
        <circle cx="200" cy="200" r="189" fill="#23120B" />

        {segments.map((segment, index) => {
          const totalHeight = (segment.lines.length - 1) * lineHeight;
          const startY = segment.labelY - totalHeight / 2;

          return (
            <g key={index}>
              <path
                d={segment.path}
                fill={FESTIVE_COLORS[index % FESTIVE_COLORS.length]}
                stroke="#FDE68A"
                strokeWidth="2"
              />

              <text
                x={segment.labelX}
                y={startY}
                fill="#FFFBEB"
                fontSize={fontSize}
                fontWeight="bold"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${segment.textRotation}, ${segment.labelX}, ${segment.labelY})`}
              >
                {segment.lines.map((line, lineIdx) => (
                  <tspan
                    key={lineIdx}
                    x={segment.labelX}
                    dy={lineIdx === 0 ? 0 : lineHeight}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}

        <circle cx="200" cy="200" r="28" fill="#FACC15" />
        <circle cx="200" cy="200" r="20" fill="#991B1B" />
        <circle cx="200" cy="200" r="8" fill="#FDE68A" />
      </svg>
    </div>
  );
}