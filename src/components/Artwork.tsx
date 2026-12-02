import React, { useId } from 'react';
import { ModuleKind, seed } from '../timeline';
import {
  AGY_CORAL,
  AGY_TEAL,
  AntigravityBot,
  GEMINI_BLUE,
  GeminiStar,
  GOLD,
  INK,
  Label,
  PAPER,
  SAGE,
  Star,
} from './Drawing';

/** Scene 1: Blueprint Mind-Map Architecture (Gemini planning stage) */
const PlanArt = ({ t, small }: { t: number; small: boolean }) => (
  <>
    <rect width="220" height="300" fill="url(#plan-bg)" />
    {/* Subtle notebook dot grid */}
    {!small &&
      Array.from({ length: 42 }, (_, i) => (
        <circle
          key={i}
          cx={18 + (i % 6) * 36}
          cy={24 + Math.floor(i / 6) * 42}
          r="1.3"
          fill="#a4b0dc"
          opacity=".35"
        />
      ))}
    {/* Connecting curved hand-drawn arrows */}
    <path
      d="M110 105 C80 120 55 135 55 162 M110 105 C140 120 165 135 165 162 M110 105 V218"
      fill="none"
      stroke="#505e99"
      strokeWidth="2.4"
      strokeDasharray="6 5"
      strokeDashoffset={-t * 18}
    />
    {/* Top blueprint header tag */}
    <rect x="24" y="20" width="172" height="30" rx="8" fill="#fffdf6" stroke={INK} strokeWidth="2" />
    <Label x={110} y={40} size={14} anchor="middle" weight={700}>
      架构蓝图 · PLAN
    </Label>
    {/* Central Gemini star hub */}
    <g transform={`translate(110 102) scale(${1 + 0.04 * Math.sin(t * 4)}) translate(-110 -102)`}>
      <circle cx="110" cy="102" r="32" fill="#e6ebff" stroke={INK} strokeWidth="2.2" />
      <Star x={110} y={102} r={21} fill={GEMINI_BLUE} />
      <Star x={110} y={102} r={9} fill="#fff9d8" />
    </g>
    {/* Three child blueprint cards */}
    {[
      { x: 18, y: 158, w: 74, c: '#fff3ce', title: '需求拆解' },
      { x: 128, y: 158, w: 74, c: '#d8f1ea', title: '接口协议' },
      { x: 52, y: 222, w: 116, c: '#f9e1da', title: '自动验证 ✓' },
    ].map((n, i) => (
      <g key={n.title} transform={`translate(0 ${Math.sin(t * 3 + i * 1.4) * 3})`}>
        <rect x={n.x} y={n.y} width={n.w} height="44" rx="9" fill={n.c} stroke={INK} strokeWidth="2" />
        <Label x={n.x + n.w / 2} y={n.y + 27} size={13} anchor="middle" weight={700}>
          {n.title}
        </Label>
      </g>
    ))}
    {!small && (
      <>
        <Star x={32} y={84} r={5} fill={GOLD} />
        <Star x={188} y={96} r={6} fill="#fffdf1" />
      </>
    )}
  </>
);

/** Scene 2: Hand-Drawn Code Editor & Terminal */
const CodeArt = ({ t, small }: { t: number; small: boolean }) => (
  <>
    <rect width="220" height="300" fill="url(#code-bg)" />
    {/* Editor window card */}
    <rect x="14" y="18" width="192" height="176" rx="11" fill="#2c3142" stroke={INK} strokeWidth="2.4" />
    <circle cx="30" cy="33" r="4" fill="#e48786" />
    <circle cx="44" cy="33" r="4" fill={GOLD} />
    <circle cx="58" cy="33" r="4" fill="#8cc49d" />
    <Label x={196} y={37} size={11} fill="#adb6d4" anchor="end">
      engine.ts
    </Label>
    <path d="M14 46 H206" stroke="#454d66" strokeWidth="1.5" />
    {/* Syntax-colored code bars scrolling gently */}
    {[
      [26, 62, 46, '#9cb0f0'],
      [78, 62, 82, '#f2cf65'],
      [38, 82, 94, '#7fd1c7'],
      [138, 82, 44, '#e99882'],
      [38, 102, 62, '#c8b8eb'],
      [106, 102, 74, '#eef1fa'],
      [38, 122, 118, '#7fd1c7'],
      [26, 142, 54, '#9cb0f0'],
      [86, 142, 68, '#a6d6a0'],
      [38, 162, 92, '#f2cf65'],
    ].map(([cx, cy, cw, col], i) => {
      const pulse = 0.85 + 0.15 * Math.sin(t * 4 + i);
      return (
        <rect
          key={i}
          x={cx as number}
          y={cy as number}
          width={(cw as number) * (i === 9 ? 0.5 + 0.5 * ((t * 1.4) % 1) : 1)}
          height="10"
          rx="5"
          fill={col as string}
          opacity={pulse}
        />
      );
    })}
    {/* Blinking cursor */}
    <rect x="136" y="160" width="5" height="14" rx="2" fill="#fffdf6" opacity={Math.sin(t * 10) > 0 ? 1 : 0.15} />
    {/* Bottom terminal box */}
    <rect x="14" y="206" width="192" height="76" rx="10" fill="#fffdf5" stroke={INK} strokeWidth="2.2" />
    <Label x={26} y={230} size={13} fill={GEMINI_BLUE} weight={700}>
      $ agy run verify
    </Label>
    <Label x={26} y={252} size={13} fill={SAGE} weight={700}>
      ✓ 12 tests passed
    </Label>
    {!small && (
      <rect
        x="26"
        y="262"
        width={168 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.5)))}
        height="8"
        rx="4"
        fill={AGY_TEAL}
      />
    )}
  </>
);

/** Scene 3: Procedural Motion / Vibe Motion Sandbox */
const MotionArt = ({ t, small }: { t: number; small: boolean }) => (
  <>
    <rect width="220" height="300" fill="url(#motion-bg)" />
    {!small &&
      Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={seed(i + 15) * 220} cy={seed(i + 45) * 280} r="2.2" fill="#ffffff" opacity=".45" />
      ))}
    {/* Floating bezier motion path */}
    <path
      d="M20 220 C60 110 155 210 202 82"
      fill="none"
      stroke={AGY_CORAL}
      strokeWidth="3.2"
      strokeDasharray="8 6"
      strokeDashoffset={-t * 28}
    />
    {/* Keyframe control diamonds */}
    {[
      [28, 205],
      [110, 152],
      [192, 95],
    ].map(([kx, ky], i) => (
      <rect
        key={i}
        x={kx - 6}
        y={ky - 6}
        width="12"
        height="12"
        rx="2"
        fill={GOLD}
        stroke={INK}
        strokeWidth="1.8"
        transform={`rotate(45 ${kx} ${ky})`}
      />
    ))}
    {/* Spinning isometric-ish hand-drawn ring + cube */}
    <g transform={`translate(110 132) rotate(${Math.sin(t * 3) * 14})`}>
      <ellipse cx="0" cy="0" rx="68" ry="26" fill="none" stroke={GEMINI_BLUE} strokeWidth="3" strokeDasharray="10 6" />
      <ellipse
        cx="0"
        cy="0"
        rx="54"
        ry="20"
        fill="none"
        stroke={AGY_TEAL}
        strokeWidth="2.4"
        transform={`rotate(${t * 36})`}
      />
      <rect x="-28" y="-28" width="56" height="56" rx="14" fill="#fffdf6" stroke={INK} strokeWidth="2.4" />
      <Star x={0} y={0} r={18} fill={GEMINI_BLUE} rotate={t * 24} />
    </g>
    {/* Tiny bouncing AGY bot badge at bottom */}
    <g transform={`translate(70 ${208 + Math.sin(t * 5) * 5})`}>
      <rect x="0" y="0" width="80" height="32" rx="10" fill={PAPER} stroke={INK} strokeWidth="2" />
      <Label x={34} y={21} size={14} anchor="middle" weight={700}>
        60fps
      </Label>
      <Star x={64} y={16} r={7} fill={GOLD} />
    </g>
  </>
);

/** Scene 4: Live Launched App Celebration Stage */
const LiveArt = ({
  t,
  small,
  punch = 0,
  flash = 0,
  zeroG = 0,
}: {
  t: number;
  small: boolean;
  punch?: number;
  flash?: number;
  zeroG?: number;
}) => {
  // When gravity drops to 0.0g, characters INSIDE the phone screen ALSO levitate off the disco floor!
  const floatLift = !small && zeroG > 0.05 ? -zeroG * (18 + 6 * Math.sin(t * 4.6)) : 0;
  // True Disney Squash & Stretch driven by "动效弹性" (punch)
  const wave = Math.sin(t * 9.2);
  const duoSx = 1 + punch * (0.09 - 0.16 * wave);
  const duoSy = 1 + punch * (0.11 + 0.22 * wave);
  const orbY = 37 + floatLift * 0.25;
  const starGlow = Math.min(1.4, flash);
  return (
  <>
    <rect width="220" height="300" fill="url(#live-bg)" />
    {/* Ambient stage lighting wash driven directly by "舞台星光" (flash) */}
    {!small && starGlow > 0.02 && (
      <circle cx="110" cy={orbY + 24} r={70 + starGlow * 95} fill="url(#stage-orb-glow)" opacity={Math.min(0.68, starGlow * 0.56)} />
    )}
    {/* Stage light beams dramatically brighten & widen with "舞台星光" */}
    <g opacity={0.08 + Math.min(0.46, starGlow * 0.44)}>
      {[0, 1, 2].map((i) => {
        const spread = 24 + starGlow * 16;
        const base = -55 + i * 135;
        return (
          <path
            key={i}
            transform={`rotate(${Math.sin(t * 2.2 + i) * 20} 110 26)`}
            d={`M110 26 L${base - spread} 215 L${base + spread} 215 Z`}
            fill={i === 1 ? '#fae3a5' : '#b2c8ff'}
          />
        );
      })}
    </g>
    {/* Perspective glowing dance floor */}
    <path d="M0 208 H220 V300 H0 Z" fill="#232c4f" />
    {Array.from({ length: 6 }, (_, row) => {
      const y1 = 209 + Math.pow(row / 6, 1.65) * 91;
      const y2 = 209 + Math.pow((row + 1) / 6, 1.65) * 91;
      const w1 = 36 + (y1 - 209) * 2.1;
      const w2 = 36 + (y2 - 209) * 2.1;
      return Array.from({ length: 8 }, (_, col) => (
        <path
          key={`${row}-${col}`}
          d={`M${110 - w1 / 2 + (col * w1) / 8} ${y1} L${110 - w1 / 2 + ((col + 1) * w1) / 8} ${y1} L${110 - w2 / 2 + ((col + 1) * w2) / 8} ${y2} L${110 - w2 / 2 + (col * w2) / 8} ${y2} Z`}
          fill={['#6e86d6', '#68b8af', '#3f4f8c', '#b6a8d9', '#d17a62', '#f2cf65'][(row * 3 + col + Math.floor(t * 2.6)) % 6]}
          opacity=".85"
        />
      ));
    })}
    {/* Elastic bounce ripple rings on dance floor driven by "动效弹性" (punch) */}
    {!small && punch > 0.12 && (
      <g opacity={Math.min(0.85, punch * 0.72)}>
        {[0, 1].map((ri) => {
          const rp = (t * 2.1 + ri * 0.5) % 1;
          return (
            <ellipse
              key={ri}
              cx="110"
              cy="224"
              rx={28 + rp * (42 + punch * 34)}
              ry={6 + rp * (9 + punch * 7)}
              fill="none"
              stroke={ri === 0 ? GOLD : '#fffdf5'}
              strokeWidth={Math.max(1, (1 - rp) * 2.8)}
              opacity={1 - rp}
            />
          );
        })}
      </g>
    )}
    {/* Hanging geometric disco-orb + glowing halo when "舞台星光" rises */}
    <path d="M110 0 V20" stroke={INK} strokeWidth="2" />
    {!small && starGlow > 0.04 && (
      <circle cx="110" cy={orbY} r={19 + starGlow * 28} fill="url(#stage-orb-glow)" opacity={Math.min(0.92, starGlow * 0.85)} />
    )}
    <circle cx="110" cy={orbY} r="17" fill="#e6e2f7" stroke={INK} strokeWidth="2" />
    <path d={`M95 ${orbY} H125 M110 ${orbY - 17} V${orbY + 17}`} stroke="#7c77b8" strokeWidth="1" />
    <Star x={103} y={orbY - 8} r={4 + starGlow * 4.5} fill="white" rotate={t * 38} />
    {/* Both mascots celebrating together — Disney squash & stretch ("动效弹性") + 0.0g levitation! */}
    <g transform={`translate(110 ${216 + floatLift}) scale(${duoSx} ${duoSy}) translate(-110 -216)`}>
      <GeminiStar x={38} y={145} s={0.62} t={t} dance mood="happy" glasses={t > 20.0} />
      <AntigravityBot x={115} y={152} s={0.62} t={t} dance zeroG mood="happy" glasses={t > 20.0} />
    </g>
    {/* Twinkling Gemini stage stars scaling vividly from 0% -> 85%+ with "舞台星光"! */}
    {!small &&
      starGlow > 0.03 &&
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const twinkle = 0.52 + 0.48 * Math.sin(t * 5.2 + i * 1.9);
        const rad = (2.2 + starGlow * (4.8 + (i % 3) * 1.6)) * twinkle;
        return (
          <Star
            key={i}
            x={18 + seed(i + 220) * 184}
            y={48 + seed(i + 230) * 145}
            r={rad}
            fill={i % 3 === 0 ? GOLD : i % 3 === 1 ? '#fffdf5' : '#b7d0ff'}
            rotate={t * (i % 2 ? 32 : -28) + i * 24}
          />
        );
      })}
  </>
  );
};

export const Art = ({
  kind,
  t = 0,
  small = false,
  punch = 0,
  flash = 0,
  zeroG = 0,
}: {
  kind: ModuleKind;
  t?: number;
  small?: boolean;
  punch?: number;
  flash?: number;
  zeroG?: number;
}) =>
  kind === 'plan' ? (
    <PlanArt t={t} small={small} />
  ) : kind === 'code' ? (
    <CodeArt t={t} small={small} />
  ) : kind === 'motion' ? (
    <MotionArt t={t} small={small} />
  ) : (
    <LiveArt t={t} small={small} punch={punch} flash={flash} zeroG={zeroG} />
  );

export const ArtTile = ({
  x,
  y,
  w,
  h,
  kind,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: ModuleKind;
}) => {
  const id = useId().replace(/:/g, '');
  const viewBox = kind === 'plan' ? '0 15 220 245' : kind === 'code' ? '0 14 220 205' : '0 0 220 300';
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} rx="5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <svg x={x} y={y} width={w} height={h} viewBox={viewBox} preserveAspectRatio="xMidYMid slice">
          <use href={`#thumb-${kind}`} />
        </svg>
      </g>
    </g>
  );
};

export const ArtDefs = () => (
  <defs>
    {/* Official Gemini star gradient (soft watercolor tuning for cream paper) */}
    <linearGradient id="gemini-body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#5a8cf2" />
      <stop offset="55%" stopColor="#7779e6" />
      <stop offset="100%" stopColor="#b07ae0" />
    </linearGradient>
    {/* Official Google Antigravity 4-color gradient (Blue -> Green -> Gold -> Coral Red) */}
    <linearGradient id="agy-grad" x1="0%" y1="90%" x2="100%" y2="10%">
      <stop offset="0%" stopColor="#4c8df5" />
      <stop offset="38%" stopColor="#49b875" />
      <stop offset="70%" stopColor="#f4c44e" />
      <stop offset="100%" stopColor="#e56353" />
    </linearGradient>
    <linearGradient id="plan-bg" x2="0" y2="1">
      <stop stopColor="#eef1fc" />
      <stop offset="1" stopColor="#fdf8ea" />
    </linearGradient>
    <linearGradient id="code-bg" x2="0" y2="1">
      <stop stopColor="#e8efe9" />
      <stop offset="1" stopColor="#f5eedb" />
    </linearGradient>
    <linearGradient id="motion-bg" x2="0" y2="1">
      <stop stopColor="#d4efe7" />
      <stop offset="1" stopColor="#f8f2de" />
    </linearGradient>
    <linearGradient id="live-bg" x2="0" y2="1">
      <stop stopColor="#465392" />
      <stop offset="0.65" stopColor="#7b72b5" />
      <stop offset="1" stopColor="#3e3b72" />
    </linearGradient>
    <radialGradient id="stage-orb-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#fff7d1" stopOpacity="0.95" />
      <stop offset="45%" stopColor="#a7c4ff" stopOpacity="0.52" />
      <stop offset="100%" stopColor="#7b72b5" stopOpacity="0" />
    </radialGradient>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <path d="M0 0 V8 M3 0 V8" stroke="#34312a" strokeWidth=".9" opacity=".32" />
    </pattern>
    <pattern id="paper-grain" width="80" height="80" patternUnits="userSpaceOnUse">
      {Array.from({ length: 26 }, (_, i) => (
        <circle
          key={i}
          cx={seed(i) * 80}
          cy={seed(i + 80) * 80}
          r={0.3 + seed(i + 90) * 0.7}
          fill="#8b7c63"
          opacity=".16"
        />
      ))}
    </pattern>
    {(['plan', 'code', 'motion', 'live'] as const).map((kind) => (
      <g id={`thumb-${kind}`} key={kind}>
        <Art kind={kind} small t={1} />
      </g>
    ))}
  </defs>
);
