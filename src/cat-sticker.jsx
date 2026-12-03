import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

// Orange cat sticker, original design. Looser, more alive motion than v1:
// hops with squash and stretch that land on the ground, a head tilt, floppy ears,
// paws waving, and blinking. Loop length 120 frames (4 s at 30 fps); every motion
// uses an integer number of cycles so the last frame joins the first seamlessly.
const LOOP = 120;
const TAU = Math.PI * 2;

const OUTLINE = "#ffffff";
const ORANGE = "#f7a23b";
const ORANGE_DARK = "#e0841f";
const DARK = "#3b1d12";
const PINK = "#ff6b8b";

export const CatSticker = () => {
  const frame = useCurrentFrame();
  const t = (frame % LOOP) / LOOP;

  // Hop: |sin| gives two hops per loop, with contact (hop = 0) on the ground
  const hop = Math.abs(Math.sin(t * TAU * 2));
  const airY = -hop * 46;                         // height of the jump
  const landing = 1 - hop;                        // 1 on the ground, 0 at the peak
  const scaleY = 1 - 0.1 * landing + 0.05 * hop;  // squash on landing, stretch in the air
  const scaleX = 1 + 0.08 * landing - 0.03 * hop;

  const tilt = Math.sin(t * TAU) * 9;             // head tilt, one sway per loop
  const mouthOpen = 0.5 + 0.5 * Math.sin(t * TAU * 4);
  const earSwing = Math.sin(t * TAU * 2);         // ears flop with each hop

  const blinkFrame = frame % LOOP;
  const blink = blinkFrame >= 84 && blinkFrame <= 90 ? 0.12 : 1;

  // Paws wave in opposite directions
  const pawL = Math.sin(t * TAU * 2) * 20;
  const pawR = -Math.sin(t * TAU * 2) * 20;

  return (
    <AbsoluteFill style={{ background: "#ffc93c", justifyContent: "center", alignItems: "center" }}>
      <svg width={1720} height={1720} viewBox="0 0 400 400" style={{ overflow: "visible" }}>
        {/* Whole cat: jump, then squash and stretch around its feet at (200, 380) */}
        <g transform={`translate(0 ${airY}) translate(200 380) scale(${scaleX} ${scaleY}) translate(-200 -380)`}>
          {/* Body with white sticker outline */}
          <g stroke={OUTLINE} strokeWidth={26} strokeLinejoin="round" fill={OUTLINE}>
            <ellipse cx={200} cy={290} rx={118} ry={98} />
          </g>
          <ellipse cx={200} cy={290} rx={118} ry={98} fill={ORANGE} />
          <ellipse cx={200} cy={300} rx={70} ry={58} fill={ORANGE_DARK} opacity={0.25} />

          {/* Waving paws, drawn behind the head */}
          <g transform={`translate(0 ${pawL})`}>
            <ellipse cx={94} cy={300} rx={28} ry={40} fill={ORANGE} stroke={OUTLINE} strokeWidth={12} transform="rotate(-18 94 300)" />
          </g>
          <g transform={`translate(0 ${pawR})`}>
            <ellipse cx={306} cy={300} rx={28} ry={40} fill={ORANGE} stroke={OUTLINE} strokeWidth={12} transform="rotate(18 306 300)" />
          </g>

          {/* Head with tilt around its base */}
          <g transform={`rotate(${tilt} 200 260)`}>
            <g stroke={OUTLINE} strokeWidth={26} strokeLinejoin="round" fill={OUTLINE}>
              <ellipse cx={200} cy={168} rx={126} ry={104} />
            </g>

            {/* Ears: floppy, swinging with each hop */}
            <g transform={`rotate(${-earSwing * 8} 110 110)`}>
              <path d="M92 112 L120 40 L172 100 Z" fill={OUTLINE} stroke={OUTLINE} strokeWidth={22} strokeLinejoin="round" />
              <path d="M96 112 L122 56 L166 102 Z" fill={ORANGE} />
              <path d="M108 104 L122 74 L146 100 Z" fill={PINK} />
            </g>
            <g transform={`rotate(${earSwing * 8} 290 110)`}>
              <path d="M308 112 L280 40 L228 100 Z" fill={OUTLINE} stroke={OUTLINE} strokeWidth={22} strokeLinejoin="round" />
              <path d="M304 112 L278 56 L234 102 Z" fill={ORANGE} />
              <path d="M292 104 L278 74 L254 100 Z" fill={PINK} />
            </g>

            <ellipse cx={200} cy={168} rx={126} ry={104} fill={ORANGE} />

            {/* Eyes with blink */}
            <ellipse cx={150} cy={162} rx={15} ry={22 * blink} fill={DARK} />
            <ellipse cx={250} cy={162} rx={15} ry={22 * blink} fill={DARK} />
            <circle cx={155} cy={154} r={5} fill="#ffffff" />
            <circle cx={255} cy={154} r={5} fill="#ffffff" />

            {/* Blush and nose */}
            <ellipse cx={122} cy={206} rx={20} ry={12} fill={PINK} opacity={0.55} />
            <ellipse cx={278} cy={206} rx={20} ry={12} fill={PINK} opacity={0.55} />
            <path d="M190 190 L210 190 L200 202 Z" fill="#ff7aa2" />

            {/* Open mouth, pulsing */}
            <g transform={`translate(200 226) scale(1 ${0.5 + mouthOpen * 0.5}) translate(-200 -226)`}>
              <path d="M172 222 Q200 264 228 222 Q200 232 172 222 Z" fill={DARK} />
              <path d="M184 246 Q200 262 216 246 Q200 252 184 246 Z" fill={PINK} />
            </g>

            {/* Whiskers */}
            <g stroke={DARK} strokeWidth={4} strokeLinecap="round">
              <line x1={80} y1={196} x2={44} y2={188} />
              <line x1={82} y1={212} x2={44} y2={220} />
              <line x1={320} y1={196} x2={356} y2={188} />
              <line x1={318} y1={212} x2={356} y2={220} />
            </g>
          </g>

          {/* Feet */}
          <ellipse cx={152} cy={374} rx={36} ry={22} fill={ORANGE} stroke={OUTLINE} strokeWidth={10} />
          <ellipse cx={248} cy={374} rx={36} ry={22} fill={ORANGE} stroke={OUTLINE} strokeWidth={10} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
