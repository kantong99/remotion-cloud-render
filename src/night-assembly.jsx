import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";

// Night scene with an assembly intro: the kuntilanak and pocong are built from scattered
// pieces that fly in and lock together over the first 1.6 s, then they keep the same
// smooth idle motion as the loop version. Original characters, flat cartoon style.
const LOOP = 120;
const TAU = Math.PI * 2;
const ASSEMBLE_FRAMES = 48;
const INK = "#14101c";
const WHITE = "#f4f1f8";
const HAIR = "#15121f";
const RED = "#e8384f";

const STARS = [
  [180, 90], [420, 60], [640, 140], [980, 70], [1240, 200], [1500, 90],
  [560, 260], [1400, 320], [90, 280], [860, 40], [1120, 380], [260, 200],
];

// Each piece starts displaced (dx, dy, rot) and fades in while it flies to its place.
const Part = ({ a, dx, dy, rot, origin, children }) => {
  const k = 1 - a;
  return (
    <g transform={`translate(${k * dx} ${k * dy}) rotate(${k * rot} ${origin[0]} ${origin[1]})`} opacity={a}>
      {children}
    </g>
  );
};

export const NightAssembly = () => {
  const frame = useCurrentFrame();
  const t = (frame % LOOP) / LOOP;
  const s = (k, p = 0) => Math.sin(TAU * k * t + p);
  const c = (k, p = 0) => (1 - Math.cos(TAU * k * t + p)) / 2;

  // Assembly progress 0 -> 1 with a soft landing
  const a = interpolate(frame, [0, ASSEMBLE_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Idle motion only starts once the pieces have locked, so the loop does not fight the intro
  const idle = interpolate(frame, [ASSEMBLE_FRAMES, ASSEMBLE_FRAMES + 12], [0, 1], { extrapolateRight: "clamp" });

  const pocongY = -c(2) * 44 * idle;
  const pocongScaleY = 1 + c(2) * 0.03 * idle;
  const crawlY = -c(2) * 10 * idle;
  const armL = 24 * s(2) * idle;
  const armR = -24 * s(2) * idle;
  const hairSway = 3 * s(1, 0.4) * idle;
  const treeSway = 1.6 * s(1) * idle;
  const glow = 150 + 8 * s(1);

  return (
    <AbsoluteFill style={{ background: "#0c1226" }}>
      <svg width={3840} height={2160} viewBox="0 0 1600 900" style={{ overflow: "hidden" }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1030" />
            <stop offset="1" stopColor="#25325a" />
          </linearGradient>
          <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
            <stop offset="60%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
          </radialGradient>
        </defs>

        <rect width={1600} height={900} fill="url(#sky)" />
        <circle cx={1290} cy={170} r={glow} fill="#fff6c8" opacity={0.12} />
        <circle cx={1290} cy={170} r={92} fill="#fbf3c4" />
        <circle cx={1262} cy={150} r={14} fill="#ece2a8" opacity={0.7} />
        <circle cx={1318} cy={192} r={9} fill="#ece2a8" opacity={0.7} />
        {STARS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3.5} fill="#ffffff" opacity={0.35 + 0.45 * (0.5 + 0.5 * Math.sin(TAU * (t + i * 0.13)))} />
        ))}

        <path d="M0 700 Q200 640 420 690 T860 680 T1300 690 T1600 660 L1600 900 L0 900 Z" fill="#1a2446" />

        <g transform={`rotate(${treeSway} 330 760)`}>
          <Part a={a} dx={-300} dy={-200} rot={-30} origin={[340, 760]}>
            <path d="M320 760 Q332 600 350 460 Q356 380 336 300 L362 300 Q370 380 368 460 Q380 600 372 760 Z" fill="#1c1626" />
          </Part>
          <Part a={a} dx={-200} dy={-150} rot={-20} origin={[352, 420]}>
            <path d="M352 470 Q300 430 250 380" stroke="#1c1626" strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d="M364 420 Q420 380 470 330" stroke="#1c1626" strokeWidth={12} fill="none" strokeLinecap="round" />
            <path d="M346 340 Q300 300 280 230" stroke="#1c1626" strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d="M352 310 Q400 270 430 220" stroke="#1c1626" strokeWidth={9} fill="none" strokeLinecap="round" />
          </Part>
        </g>

        <path d="M0 760 Q400 735 800 752 T1600 745 L1600 900 L0 900 Z" fill="#131a33" />

        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={300 + i * 520 + 40 * s(1, i)} cy={740 + i * 14} rx={300} ry={26} fill="#8fa3d6" opacity={0.1 * a} />
        ))}

        {/* KUNTILANAK pieces */}
        <g transform={`translate(0 ${crawlY})`}>
          <Part a={a} dx={-420} dy={80} rot={-50} origin={[760, 560]}>
            <g transform={`rotate(${hairSway} 760 560)`}>
              <path d="M700 520 Q660 640 690 760 L780 760 Q800 640 790 520 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            </g>
          </Part>
          <Part a={a} dx={380} dy={120} rot={40} origin={[760, 700]}>
            <path d="M700 620 Q760 600 820 620 L860 760 L690 760 Z" fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </Part>
          <Part a={a} dx={-300} dy={200} rot={-60} origin={[712, 640]}>
            <g transform={`rotate(${armL} 712 640)`}>
              <path d="M712 640 L610 700" stroke={WHITE} strokeWidth={30} strokeLinecap="round" />
              <path d="M712 640 L610 700" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
            </g>
          </Part>
          <Part a={a} dx={320} dy={220} rot={60} origin={[800, 640]}>
            <g transform={`rotate(${armR} 800 640)`}>
              <path d="M800 640 L880 700" stroke={WHITE} strokeWidth={30} strokeLinecap="round" />
              <path d="M800 640 L880 700" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
            </g>
          </Part>
          <Part a={a} dx={0} dy={-420} rot={0} origin={[752, 580]}>
            <circle cx={752} cy={580} r={74} fill={WHITE} stroke={INK} strokeWidth={6} />
            <path d="M676 570 Q690 486 752 500 Q818 490 828 570 Q800 530 752 532 Q706 530 676 570 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <ellipse cx={728} cy={590} rx={11} ry={15} fill={INK} />
            <ellipse cx={776} cy={590} rx={11} ry={15} fill={INK} />
            <circle cx={731} cy={584} r={4} fill="#ffffff" />
            <circle cx={779} cy={584} r={4} fill="#ffffff" />
            <ellipse cx={712} cy={614} rx={12} ry={7} fill="#ff7a8f" opacity={0.7} />
            <ellipse cx={792} cy={614} rx={12} ry={7} fill="#ff7a8f" opacity={0.7} />
            <path d="M744 618 Q752 626 760 618" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </Part>
          <Part a={a} dx={0} dy={-520} rot={-25} origin={[752, 480]}>
            <path d="M706 500 L798 500 L792 470 L712 470 Z" fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={742} y={474} width={20} height={20} fill={RED} />
            <rect x={738} y={478} width={28} height={12} fill={RED} />
          </Part>
        </g>

        {/* POCONG pieces */}
        <g transform={`translate(0 ${pocongY}) translate(1180 760) scale(1 ${pocongScaleY}) translate(-1180 -760)`}>
          <Part a={a} dx={520} dy={160} rot={35} origin={[1180, 680]}>
            <path d="M1120 600 C1120 510 1240 510 1240 600 L1248 748 Q1180 772 1112 748 Z" fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <g stroke="#cfcbdb" strokeWidth={5} fill="none" strokeLinecap="round">
              <path d="M1116 630 Q1180 644 1244 630" />
              <path d="M1114 680 Q1180 694 1246 680" />
              <path d="M1113 728 Q1180 740 1247 728" />
            </g>
          </Part>
          <Part a={a} dx={0} dy={-380} rot={0} origin={[1180, 560]}>
            <path d="M1166 512 Q1180 494 1194 512" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <ellipse cx={1158} cy={572} rx={12} ry={17} fill={INK} />
            <ellipse cx={1202} cy={572} rx={12} ry={17} fill={INK} />
            <circle cx={1162} cy={566} r={4.5} fill="#ffffff" />
            <circle cx={1206} cy={566} r={4.5} fill="#ffffff" />
            <path d="M1170 604 Q1180 614 1190 604" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </Part>
        </g>

        <rect width={1600} height={900} fill="url(#vignette)" />
      </svg>
    </AbsoluteFill>
  );
};
