import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

// Five assembly motion graphics. Each one builds its subject from loose pieces that fly
// in, spin into place and lock, staggered by delay, then the whole subject floats gently.
// Original artwork. 4 s (120 frames) at 30 fps, square 1080x1080, viewBox 1000x1000.
const LOOP = 120;
const ASSEMBLE = 46;
const TAU = Math.PI * 2;
const INK = "#14101c";
const WHITE = "#f7f4fb";
const ORANGE = "#f7a23b";
const HAIR = "#15121f";
const PINK = "#ff6b8b";
const RED = "#e8384f";

const heart = (x, y, s, fill, opacity = 1) => (
  <path
    d="M0 6 C-14 -6 -8 -16 0 -8 C8 -16 14 -6 0 6 Z"
    fill={fill}
    opacity={opacity}
    transform={`translate(${x} ${y}) scale(${s})`}
  />
);

const starPath = (cx, cy, r) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
};

// Each piece: element, where it starts (dx, dy, rot), its centre (ox, oy), and when it starts (delay)
const SCENES = {
  cat: {
    bg: "#ffc93c",
    pieces: [
      { el: <ellipse cx={500} cy={720} rx={250} ry={200} fill={ORANGE} stroke={INK} strokeWidth={14} />, dx: 0, dy: 320, rot: 25, ox: 500, oy: 720, delay: 0 },
      { el: <ellipse cx={500} cy={440} rx={270} ry={230} fill={ORANGE} stroke={INK} strokeWidth={14} />, dx: -360, dy: -220, rot: -35, ox: 500, oy: 440, delay: 4 },
      { el: <path d="M280 330 L320 150 L450 260 Z" fill={ORANGE} stroke={INK} strokeWidth={14} strokeLinejoin="round" />, dx: -300, dy: -300, rot: -60, ox: 340, oy: 260, delay: 8 },
      { el: <path d="M720 330 L680 150 L550 260 Z" fill={ORANGE} stroke={INK} strokeWidth={14} strokeLinejoin="round" />, dx: 300, dy: -300, rot: 60, ox: 660, oy: 260, delay: 8 },
      { el: <g><ellipse cx={410} cy={430} rx={34} ry={46} fill={INK} /><ellipse cx={590} cy={430} rx={34} ry={46} fill={INK} /><circle cx={420} cy={414} r={10} fill="#fff" /><circle cx={600} cy={414} r={10} fill="#fff" /></g>, dx: 0, dy: -400, rot: 0, ox: 500, oy: 430, delay: 12 },
      { el: <path d="M480 500 L520 500 L500 525 Z" fill="#ff7aa2" />, dx: 0, dy: -300, rot: 0, ox: 500, oy: 512, delay: 16 },
      { el: <path d="M440 540 Q500 610 560 540 Q500 560 440 540 Z" fill={INK} />, dx: 200, dy: 300, rot: -30, ox: 500, oy: 560, delay: 16 },
      { el: <g stroke={INK} strokeWidth={8} strokeLinecap="round"><line x1={220} y1={500} x2={120} y2={480} /><line x1={222} y1={520} x2={120} y2={540} /><line x1={780} y1={500} x2={880} y2={480} /><line x1={778} y1={520} x2={880} y2={540} /></g>, dx: 0, dy: 400, rot: 0, ox: 500, oy: 510, delay: 20 },
      { el: <g><ellipse cx={330} cy={520} rx={40} ry={22} fill={PINK} opacity={0.6} /><ellipse cx={670} cy={520} rx={40} ry={22} fill={PINK} opacity={0.6} /></g>, dx: 0, dy: 0, rot: 0, ox: 500, oy: 520, delay: 22, fadeOnly: true },
    ],
  },
  moon: {
    bg: "#0c1226",
    pieces: [
      { el: <path d="M520 200 A260 260 0 1 0 780 640 A210 210 0 1 1 520 200 Z" fill="#fbf3c4" />, dx: -400, dy: 0, rot: -90, ox: 560, oy: 420, delay: 0 },
      { el: <path d={starPath(250, 250, 46)} fill="#ffe27a" />, dx: -500, dy: -400, rot: 240, ox: 250, oy: 250, delay: 6 },
      { el: <path d={starPath(760, 220, 36)} fill="#ffe27a" />, dx: 500, dy: -400, rot: -240, ox: 760, oy: 220, delay: 10 },
      { el: <path d={starPath(830, 640, 40)} fill="#ffe27a" />, dx: 500, dy: 400, rot: 240, ox: 830, oy: 640, delay: 14 },
      { el: <path d={starPath(220, 700, 32)} fill="#ffe27a" />, dx: -500, dy: 400, rot: -240, ox: 220, oy: 700, delay: 18 },
      { el: <path d={starPath(500, 150, 24)} fill="#ffe27a" />, dx: 0, dy: -500, rot: 180, ox: 500, oy: 150, delay: 22 },
    ],
  },
  pocong: {
    bg: "#cdeaff",
    pieces: [
      { el: <path d="M330 330 C330 180 670 180 670 330 L690 800 Q500 860 310 800 Z" fill={WHITE} stroke={INK} strokeWidth={14} strokeLinejoin="round" />, dx: 0, dy: 400, rot: 30, ox: 500, oy: 520, delay: 0 },
      { el: <g stroke="#cfcbdb" strokeWidth={10} fill="none" strokeLinecap="round"><path d="M322 400 Q500 430 678 400" /><path d="M318 500 Q500 530 682 500" /><path d="M315 600 Q500 630 685 600" /><path d="M312 700 Q500 730 688 700" /></g>, dx: 0, dy: 0, rot: 0, ox: 500, oy: 550, delay: 10, fadeOnly: true },
      { el: <path d="M460 190 Q500 150 540 190" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />, dx: 0, dy: -300, rot: 0, ox: 500, oy: 190, delay: 12 },
      { el: <g><ellipse cx={440} cy={400} rx={26} ry={36} fill={INK} /><ellipse cx={560} cy={400} rx={26} ry={36} fill={INK} /><circle cx={449} cy={388} r={8} fill="#fff" /><circle cx={569} cy={388} r={8} fill="#fff" /></g>, dx: -300, dy: -200, rot: -40, ox: 500, oy: 400, delay: 16 },
      { el: <path d="M480 450 Q500 470 520 450" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />, dx: 0, dy: 300, rot: 0, ox: 500, oy: 455, delay: 22 },
    ],
  },
  kunti: {
    bg: "#25325a",
    pieces: [
      { el: <path d="M300 380 Q260 700 300 880 L700 880 Q740 700 700 380 Z" fill={HAIR} stroke={INK} strokeWidth={10} strokeLinejoin="round" />, dx: -500, dy: 0, rot: -40, ox: 500, oy: 630, delay: 0 },
      { el: <path d="M330 700 Q500 650 670 700 L760 960 L240 960 Z" fill={WHITE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />, dx: 500, dy: 200, rot: 40, ox: 500, oy: 800, delay: 4 },
      { el: <circle cx={500} cy={460} r={180} fill={WHITE} stroke={INK} strokeWidth={10} />, dx: 0, dy: -500, rot: 0, ox: 500, oy: 460, delay: 8 },
      { el: <path d="M330 430 Q340 260 500 280 Q660 260 670 430 Q620 360 500 370 Q380 360 330 430 Z" fill={HAIR} stroke={HAIR} strokeWidth={6} strokeLinejoin="round" />, dx: 0, dy: -400, rot: 30, ox: 500, oy: 340, delay: 12 },
      { el: <g><path d="M400 300 L600 300 L590 230 L410 230 Z" fill={WHITE} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><rect x={480} y={240} width={40} height={40} fill={RED} /></g>, dx: 0, dy: -300, rot: -20, ox: 500, oy: 270, delay: 16 },
      { el: <g>{heart(420, 470, 3.2, RED)}{heart(580, 470, 3.2, RED)}</g>, dx: -400, dy: 0, rot: 0, ox: 500, oy: 470, delay: 20, scaleIn: true },
      { el: <g><ellipse cx={400} cy={530} rx={36} ry={20} fill={PINK} opacity={0.7} /><ellipse cx={600} cy={530} rx={36} ry={20} fill={PINK} opacity={0.7} /></g>, dx: 0, dy: 0, rot: 0, ox: 500, oy: 530, delay: 24, fadeOnly: true },
    ],
  },
  heart: {
    bg: "#fff0f5",
    pieces: [
      { el: <circle cx={400} cy={400} r={150} fill="#ff4d6d" />, dx: -500, dy: -100, rot: -90, ox: 400, oy: 400, delay: 0 },
      { el: <circle cx={600} cy={400} r={150} fill="#ff4d6d" />, dx: 500, dy: -100, rot: 90, ox: 600, oy: 400, delay: 4 },
      { el: <path d="M262 470 L738 470 L500 800 Z" fill="#ff4d6d" />, dx: 0, dy: 600, rot: 0, ox: 500, oy: 600, delay: 8 },
      { el: <g>{heart(200, 220, 4, PINK)}</g>, dx: -400, dy: -400, rot: -180, ox: 200, oy: 220, delay: 14 },
      { el: <g>{heart(800, 210, 3.4, "#ffb3c6")}</g>, dx: 400, dy: -400, rot: 180, ox: 800, oy: 210, delay: 18 },
      { el: <g>{heart(820, 780, 3, PINK)}</g>, dx: 400, dy: 400, rot: 120, ox: 820, oy: 780, delay: 22 },
    ],
  },
};

const Piece = ({ frame, p, children }) => {
  const raw = Math.min(Math.max((frame - p.delay) / ASSEMBLE, 0), 1);
  const e = 1 - Math.pow(1 - raw, 3);
  const k = 1 - e;
  if (p.fadeOnly) {
    return <g opacity={e}>{children}</g>;
  }
  if (p.scaleIn) {
    const sc = 0.2 + 0.8 * e;
    return (
      <g opacity={e} transform={`translate(${k * p.dx} ${k * p.dy}) translate(${p.ox} ${p.oy}) scale(${sc}) translate(${-p.ox} ${-p.oy})`}>
        {children}
      </g>
    );
  }
  return (
    <g opacity={Math.min(1, e * 1.5)} transform={`translate(${k * p.dx} ${k * p.dy}) rotate(${k * p.rot} ${p.ox} ${p.oy})`}>
      {children}
    </g>
  );
};

export const AssemblyScene = ({ scene }) => {
  const frame = useCurrentFrame();
  const cfg = SCENES[scene];
  const t = (frame % LOOP) / LOOP;
  // Gentle float only after the pieces have locked, so the loop does not fight the build
  const idle = interpolate(frame, [ASSEMBLE + 24, ASSEMBLE + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const floatY = Math.sin(TAU * t) * 10 * idle;
  const tilt = Math.sin(TAU * t) * 2 * idle;

  return (
    <AbsoluteFill style={{ background: cfg.bg }}>
      <svg width={1080} height={1080} viewBox="0 0 1000 1000" style={{ overflow: "hidden" }}>
        <g transform={`translate(0 ${floatY}) rotate(${tilt} 500 500)`}>
          {cfg.pieces.map((p, i) => (
            <Piece key={i} frame={frame} p={p}>
              {p.el}
            </Piece>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
