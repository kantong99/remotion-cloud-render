import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

// Original pocong + kuntilanak couple, both head over heels (bucin).
// All motion is smooth sine waves with an integer number of cycles per 120-frame loop,
// so the last frame joins the first without a jump.
const LOOP = 120;
const TAU = Math.PI * 2;
const INK = "#3b2a2a";
const PINK = "#ff6b8b";
const HEART = "#ff4d6d";
const HAIR = "#1d1a2b";

const Shape = ({ d, fill = "#ffffff" }) => (
  <g>
    <path d={d} fill="#ffffff" stroke="#ffffff" strokeWidth={24} strokeLinejoin="round" />
    <path d={d} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

const Heart = ({ x, y, s, opacity, fill = HEART }) => (
  <path
    d="M0 6 C-14 -6 -8 -16 0 -8 C8 -16 14 -6 0 6 Z"
    fill={fill}
    opacity={opacity}
    transform={`translate(${x} ${y}) scale(${s})`}
  />
);

export const BucinCouple = () => {
  const frame = useCurrentFrame();
  const t = (frame % LOOP) / LOOP;
  const s = (k, p = 0) => Math.sin(TAU * k * t + p);

  // Pocong: gentle float and a slow sway around its feet
  const pocongY = s(1) * 9;
  const pocongTilt = s(1) * 3;

  // Kuntilanak: floats out of phase, leans toward the pocong, hair sways
  const kuntY = s(1, 1.2) * 12;
  const kuntX = s(1, 0.5) * 5 - 8;
  const kuntLean = -s(1) * 3;
  const hairSway = s(2) * 4;

  // Shadow stretches a little as they float up and down
  const shadowRx = 140 - s(1) * 6;

  // Four hearts rising in a loop, each offset by a quarter of the loop
  const hearts = [0, 0.25, 0.5, 0.75].map((off, i) => {
    const p = (t + off) % 1;
    const x = 210 + [-70, -30, 40, 80][i] + Math.sin(TAU * p * 2 + i) * 10;
    const y = 250 - p * 190;
    const sc = 0.5 + 0.5 * p;
    const opacity = Math.sin(Math.PI * p);
    return <Heart key={i} x={x} y={y} s={sc} opacity={opacity} fill={i % 2 ? HEART : PINK} />;
  });

  return (
    <AbsoluteFill style={{ background: "#fff0f5", justifyContent: "center", alignItems: "center" }}>
      <svg width={1720} height={1720} viewBox="0 0 400 400" style={{ overflow: "visible" }}>
        {/* Shadow on the ground */}
        <ellipse cx={205} cy={352} rx={shadowRx} ry={13} fill="rgba(60,20,40,0.15)" />

        {/* Hearts */}
        {hearts}

        {/* POCONG (left): wrapped shroud, tie on top, big shiny eyes */}
        <g transform={`translate(0 ${pocongY}) rotate(${pocongTilt} 140 340)`}>
          <Shape d="M95 150 C95 92 185 92 185 150 L190 330 Q140 352 90 330 Z" />
          <g stroke="#d7d4de" strokeWidth={4} fill="none" strokeLinecap="round">
            <path d="M94 172 Q140 184 186 172" />
            <path d="M92 216 Q140 228 188 216" />
            <path d="M91 260 Q140 272 189 260" />
            <path d="M90 304 Q140 316 190 304" />
          </g>
          <path d="M128 94 Q140 80 152 94" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={118} cy={160} rx={9} ry={13} fill={INK} />
          <ellipse cx={162} cy={160} rx={9} ry={13} fill={INK} />
          <circle cx={121} cy={155} r={3.5} fill="#ffffff" />
          <circle cx={165} cy={155} r={3.5} fill="#ffffff" />
          <ellipse cx={100} cy={186} rx={12} ry={7} fill={PINK} opacity={0.6} />
          <ellipse cx={180} cy={186} rx={12} ry={7} fill={PINK} opacity={0.6} />
          <path d="M130 188 Q140 198 150 188" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>

        {/* KUNTILANAK (right): long hair, white dress, heart eyes */}
        <g transform={`translate(${268 + kuntX} ${kuntY}) rotate(${kuntLean} 0 340)`}>
          <g transform={`rotate(${hairSway} 0 90)`}>
            <path
              d="M-62 90 Q-82 200 -60 330 Q-40 300 -30 342 Q-10 300 0 348 Q12 300 30 342 Q42 300 60 330 Q82 200 62 90 Z"
              fill={HAIR}
              stroke={HAIR}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </g>
          <Shape d="M-48 170 Q0 150 48 170 L70 340 Q0 356 -70 340 Z" />
          <Shape d="M-52 110 A52 52 0 1 1 52 110 A52 52 0 1 1 -52 110 Z" fill="#f6f1ec" />
          <path d="M-54 104 Q-40 50 0 60 Q40 50 54 104 Q30 80 0 86 Q-30 80 -54 104 Z" fill={HAIR} stroke={HAIR} strokeWidth={4} strokeLinejoin="round" />
          <Heart x={-18} y={116} s={0.95} opacity={1} />
          <Heart x={18} y={116} s={0.95} opacity={1} />
          <ellipse cx={-30} cy={134} rx={11} ry={7} fill={PINK} opacity={0.6} />
          <ellipse cx={30} cy={134} rx={11} ry={7} fill={PINK} opacity={0.6} />
          <path d="M-8 138 Q0 146 8 138" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
