import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

// Original orange cat sticker: chubby body, open happy mouth, blush, white sticker outline.
// Loop length 120 frames (4 s at 30 fps). Every motion uses an integer number of cycles,
// so the last frame joins the first one seamlessly.
const LOOP = 120;
const TAU = Math.PI * 2;

const OUTLINE = "#ffffff";
const ORANGE = "#f7a23b";
const DARK = "#3b1d12";

export const CatSticker = () => {
  const frame = useCurrentFrame();
  const t = (frame % LOOP) / LOOP; // 0..1 per loop

  const bounce = Math.sin(t * TAU * 2) * 14;                 // two hops per loop
  const squash = 1 + Math.sin(t * TAU * 2) * 0.03;           // gentle squash and stretch
  const tilt = Math.sin(t * TAU) * 5;                        // head sways once per loop
  const mouthOpen = 0.6 + 0.4 * Math.sin(t * TAU * 4);       // mouth opens and closes 4 times

  // Blink for about 6 frames, once per loop
  const blinkFrame = frame % LOOP;
  const blink = blinkFrame >= 80 && blinkFrame <= 86 ? 0.1 : 1;

  const paw = Math.sin(t * TAU * 2) * 6;

  return (
    <AbsoluteFill style={{ background: "#ffc93c", justifyContent: "center", alignItems: "center" }}>
      <svg
        width={860}
        height={860}
        viewBox="0 0 400 400"
        style={{ overflow: "visible" }}
      >
        <g transform={`translate(0 ${-bounce}) scale(1 ${squash}) translate(0 ${200 - 200 * squash}) rotate(${tilt} 200 200)`}>
          {/* Outline (white sticker border) */}
          <g stroke={OUTLINE} strokeWidth={26} strokeLinejoin="round" fill={OUTLINE}>
            <ellipse cx={200} cy={290} rx={118} ry={98} />
            <ellipse cx={200} cy={168} rx={126} ry={104} />
            <path d="M92 110 L124 34 L172 96 Z" />
            <path d="M308 110 L276 34 L228 96 Z" />
          </g>

          {/* Body and head */}
          <ellipse cx={200} cy={290} rx={118} ry={98} fill={ORANGE} />
          <ellipse cx={200} cy={168} rx={126} ry={104} fill={ORANGE} />
          <path d="M96 112 L124 48 L168 100 Z" fill={ORANGE} />
          <path d="M304 112 L276 48 L232 100 Z" fill={ORANGE} />
          <path d="M108 104 L124 70 L150 98 Z" fill="#ffb5b5" />
          <path d="M292 104 L276 70 L250 98 Z" fill="#ffb5b5" />

          {/* Eyes: happy arcs normally, small blink */}
          <g transform={`translate(0 ${(1 - blink) * 10}) `}>
            <ellipse cx={150} cy={162} rx={15} ry={22 * blink} fill={DARK} />
            <ellipse cx={250} cy={162} rx={15} ry={22 * blink} fill={DARK} />
            <circle cx={155} cy={154} r={5} fill="#ffffff" />
            <circle cx={255} cy={154} r={5} fill="#ffffff" />
          </g>

          {/* Blush */}
          <ellipse cx={122} cy={206} rx={20} ry={12} fill="#ff6b8b" opacity={0.55} />
          <ellipse cx={278} cy={206} rx={20} ry={12} fill="#ff6b8b" opacity={0.55} />

          {/* Nose */}
          <path d="M190 190 L210 190 L200 202 Z" fill="#ff7aa2" />

          {/* Open mouth, pulsing */}
          <g transform={`translate(200 226) scale(1 ${mouthOpen}) translate(-200 -226)`}>
            <path d="M172 222 Q200 264 228 222 Q200 232 172 222 Z" fill={DARK} />
            <path d="M184 246 Q200 262 216 246 Q200 252 184 246 Z" fill="#ff6b8b" />
          </g>

          {/* Whiskers */}
          <g stroke={DARK} strokeWidth={4} strokeLinecap="round">
            <line x1={80} y1={196} x2={44} y2={188} />
            <line x1={82} y1={212} x2={44} y2={220} />
            <line x1={320} y1={196} x2={356} y2={188} />
            <line x1={318} y1={212} x2={356} y2={220} />
          </g>

          {/* Paws */}
          <ellipse cx={152} cy={374 + paw} rx={36} ry={22} fill={ORANGE} stroke={OUTLINE} strokeWidth={10} />
          <ellipse cx={248} cy={374 - paw} rx={36} ry={22} fill={ORANGE} stroke={OUTLINE} strokeWidth={10} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
