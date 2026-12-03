import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";

// Lyric lines for "Brush Your Teeth Bear", shown in order.
// Each line lasts 24 frames (0.8 s), the same length as one brushing bob.
const LINES = [
  "Brush, brush,",
  "round and round",
  "up and down",
  "the sugar's gone!",
  "top and bottom",
  "brush like Bear!",
];
const LINE_FRAMES = 24;

const SPARKLES = [
  { x: 180, y: 420, r: 26, d: 0 },
  { x: 900, y: 560, r: 34, d: 9 },
  { x: 240, y: 1180, r: 22, d: 17 },
  { x: 860, y: 1320, r: 30, d: 5 },
  { x: 540, y: 300, r: 18, d: 13 },
];

export const BearMotion = () => {
  const frame = useCurrentFrame();

  // Title: slides up and settles with a small overshoot
  const titleY = interpolate(frame, [0, 22], [140, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  const titleOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const titlePulse = 1 + 0.03 * Math.sin((frame / 30) * Math.PI * 2);

  const lineIndex = Math.min(Math.floor(frame / LINE_FRAMES), LINES.length - 1);
  const inLine = frame - lineIndex * LINE_FRAMES;
  const lineScale = interpolate(inLine, [0, 6], [0.8, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const lineOpacity = interpolate(inLine, [0, 5], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #cdeaff 0%, #fff3d9 55%, #ffd6e6 100%)",
        fontFamily: "Arial, Helvetica, sans-serif",
        overflow: "hidden",
      }}
    >
      {SPARKLES.map((s, i) => {
        const t = frame - s.d;
        const pop = interpolate(t % 40, [0, 10, 20], [0, 1, 0], { extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x - s.r,
              top: s.y - s.r,
              width: s.r * 2,
              height: s.r * 2,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.95)",
              boxShadow: "0 0 30px rgba(255,255,255,0.9)",
              transform: `scale(${pop})`,
              opacity: pop,
            }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          top: 210,
          width: "100%",
          textAlign: "center",
          opacity: titleOpacity,
          transform: `translateY(${titleY}px) scale(${titlePulse})`,
        }}
      >
        <div style={{ color: "#1d4ed8", fontSize: 92, fontWeight: 900, lineHeight: 1.05 }}>
          BRUSH YOUR
        </div>
        <div style={{ color: "#f97316", fontSize: 112, fontWeight: 900, lineHeight: 1.05 }}>
          TEETH
        </div>
        <div style={{ color: "#0f766e", fontSize: 92, fontWeight: 900, lineHeight: 1.05 }}>
          BEAR
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 1080,
          width: "100%",
          textAlign: "center",
          color: "#111827",
          fontSize: 84,
          fontWeight: 800,
          opacity: lineOpacity,
          transform: `scale(${lineScale})`,
          padding: "0 60px",
          boxSizing: "border-box",
        }}
      >
        {LINES[lineIndex]}
      </div>
    </AbsoluteFill>
  );
};
