import React from 'react';
import { boilAt } from '../timeline';

export const INK = '#302d27';
export const PAPER = '#f6f3e9';
export const GEMINI_BLUE = '#5a82e8';
export const GEMINI_LIGHT = '#9cb4f5';
export const GEMINI_SOFT = '#e3e8fb';
export const AGY_BLUE = '#4a89f3';
export const AGY_GREEN = '#49b574';
export const AGY_TEAL = '#5cb8a8';
export const AGY_CORAL = '#e06858';
export const GOLD = '#f2cf65';
export const SAGE = '#6ea56e';
export const LAVENDER = '#b29fe0';

/** Official Google Antigravity soaring-A arch path (normalized in 24x24 viewBox). */
export const AGY_LOGO_PATH =
  'M19.94 20.59c1.09.82 2.73.27 1.23-1.23C16.67 15 17.62 3 12.03 3S7.39 15 2.89 19.36c-1.64 1.64.14 2.05 1.23 1.23c4.23-2.86 3.95-7.91 7.91-7.91s3.68 5.05 7.91 7.91';

/** Standalone crisp Google Antigravity brand mark (hand-drawn ink outline + Google 4-color gradient). */
export const AntigravityLogo = ({
  x = 0,
  y = 0,
  size = 24,
  strokeWidth = 1.4,
}: {
  x?: number;
  y?: number;
  size?: number;
  strokeWidth?: number;
}) => {
  const sc = size / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <path
        d={AGY_LOGO_PATH}
        fill="url(#agy-grad)"
        stroke={INK}
        strokeWidth={strokeWidth / sc}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
};

export const Label = ({
  x,
  y,
  children,
  size = 17,
  fill = INK,
  anchor = 'start',
  weight = 400,
  ...rest
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
} & React.SVGProps<SVGTextElement>) => (
  <text
    x={x}
    y={y}
    fill={fill}
    fontFamily="Wenkai, STKaiTi, KaiTi, cursive"
    fontSize={size}
    fontWeight={weight}
    textAnchor={anchor}
    {...rest}
  >
    {children}
  </text>
);

export const Box = ({
  x,
  y,
  w,
  h,
  r = 8,
  fill = PAPER,
  stroke = INK,
  sw = 2.3,
  opacity = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  fill?: string;
  stroke?: string;
  sw?: number;
  opacity?: number;
}) => (
  <g opacity={opacity}>
    <rect x={x + 1.6} y={y + 1.4} width={w} height={h} rx={r} fill={stroke} opacity=".09" />
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={sw} />
    <path
      d={`M ${x + r + 3} ${y + 1.4} Q ${x + w * 0.52} ${y - 1} ${x + w - r} ${y + 1} M ${x + 1} ${y + r} Q ${x - 1} ${y + h * 0.6} ${x + 1.8} ${y + h - r}`}
      fill="none"
      stroke={stroke}
      strokeWidth=".55"
      opacity=".38"
    />
  </g>
);

export const Star = ({
  x,
  y,
  r = 7,
  fill = '#fff9d8',
  opacity = 1,
  rotate = 0,
}: {
  x: number;
  y: number;
  r?: number;
  fill?: string;
  opacity?: number;
  rotate?: number;
}) => (
  <path
    transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
    d={`M${x} ${y - r} Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z`}
    fill={fill}
    stroke={INK}
    strokeWidth="1.1"
    opacity={opacity}
  />
);

export const Heart = ({
  x,
  y,
  s = 1,
  fill = '#e795ae',
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 5 C-17 -7 -13 -20 -5 -19 C-1 -19 0 -13 0 -13 C1 -22 16 -23 13 -9 C11 -2 5 3 0 8Z"
    fill={fill}
    stroke={INK}
    strokeWidth="2.2"
  />
);

export const Sticker = ({
  x,
  y,
  text,
  size = 30,
  fill = GOLD,
  rotate = 0,
  frame,
  channel = 1,
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  fill?: string;
  rotate?: number;
  frame?: number;
  channel?: number;
}) => {
  const boil = frame !== undefined ? boilAt(frame, channel, 0.95) : { dx: 0, dy: 0, rot: 0 };
  return (
    <g transform={`translate(${boil.dx} ${boil.dy}) rotate(${rotate + boil.rot} ${x} ${y})`}>
      <Label
        x={x + 1}
        y={y + 3}
        size={size}
        anchor="middle"
        fill={INK}
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
        weight={700}
      >
        {text}
      </Label>
      <Label
        x={x}
        y={y}
        size={size}
        anchor="middle"
        fill={fill}
        stroke={INK}
        strokeWidth={4}
        paintOrder="stroke"
        strokeLinejoin="round"
        weight={700}
      >
        {text}
      </Label>
    </g>
  );
};

/** Hand-drawn SVG musical note (single or beamed eighth note) for Beat 7 120 BPM zero-g Drop! */
export const MusicNote = ({
  x,
  y,
  s = 1,
  color = GOLD,
  double = false,
  rotate = 0,
  opacity = 1,
}: {
  x: number;
  y: number;
  s?: number;
  color?: string;
  double?: boolean;
  rotate?: number;
  opacity?: number;
}) => (
  <g
    transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}
    opacity={opacity}
    stroke={INK}
    strokeWidth="2.1"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    {double ? (
      <>
        <path d="M-7 8 V-14 L13 -19 V3" fill="none" strokeWidth="2.6" />
        <path d="M-7 -14 L13 -19 L13 -13 L-7 -8 Z" fill={color} />
        <ellipse cx="-11" cy="9" rx="5.8" ry="4.4" transform="rotate(-18 -11 9)" fill={color} />
        <ellipse cx="9" cy="4" rx="5.8" ry="4.4" transform="rotate(-18 9 4)" fill={color} />
      </>
    ) : (
      <>
        <path d="M2 8 V-15 Q12 -13 13 -4" fill="none" strokeWidth="2.6" />
        <ellipse cx="-2" cy="9" rx="5.8" ry="4.4" transform="rotate(-18 -2 9)" fill={color} />
      </>
    )}
  </g>
);

export const Arm = ({
  x1,
  y1,
  x2,
  y2,
  bend = 0,
  bendY = -18,
  color = AGY_BLUE,
  grip = false,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bend?: number;
  bendY?: number;
  color?: string;
  grip?: boolean;
}) => {
  const cx = (x1 + x2) / 2 + bend;
  const cy = (y1 + y2) / 2 + bendY;
  const ang = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} stroke={INK} strokeWidth="11.5" />
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} stroke={color} strokeWidth="7.2" />
      {/* Expressive hand-drawn mitten/palm that opens on reach & clamps tight on grab! */}
      <g transform={`translate(${x2} ${y2}) rotate(${ang})`} stroke={INK} strokeWidth="2">
        {grip ? (
          <>
            <rect x="-6.5" y="-7.5" width="14" height="15" rx="6" fill={color} />
            <path d="M2 -6.5 v13 M6 -4.5 v9" stroke={INK} strokeWidth="1.4" opacity=".65" />
          </>
        ) : (
          <>
            <path
              d="M-6 -6 C-2 -9 4 -10 8 -5 C11 -2 10 4 6 7 C2 10 -4 9 -6 5 Z"
              fill={color}
            />
            <path d="M1 -8 C4 -12 8 -11 7 -6" fill={color} />
          </>
        )}
      </g>
    </g>
  );
};

/** Mascot 1: Gemini (小星) — Official 4-point Gemini star with blue-to-violet gradient, expressive face & 120 BPM bounce! */
export const GeminiStar = ({
  x = 0,
  y = 0,
  s = 1,
  t = 0,
  mood = 'happy',
  dance = false,
  glasses = false,
  thinking = false,
  rotate = 0,
  sx = 1,
  sy = 1,
  frame,
}: {
  x?: number;
  y?: number;
  s?: number;
  t?: number;
  mood?: 'happy' | 'think' | 'wow' | 'wink';
  dance?: boolean;
  glasses?: boolean;
  thinking?: boolean;
  rotate?: number;
  sx?: number;
  sy?: number;
  frame?: number;
}) => {
  const beatAng = t * Math.PI * 2;
  const sway = dance ? Math.sin(beatAng) * 11 : Math.sin(t * 2.6) * 2.5;
  const bob = dance ? -Math.abs(Math.sin(beatAng)) * 16 : Math.sin(t * 3.1) * 4.2;
  const squashX = (dance ? 1 + 0.09 * Math.cos(beatAng * 2) : 1) * sx;
  const squashY = (dance ? 1 - 0.09 * Math.cos(beatAng * 2) : 1) * sy;
  const boil = frame !== undefined ? boilAt(frame, 11, 0.72) : { dx: 0, dy: 0, rot: 0 };
  return (
    <g
      transform={`translate(${x + 46 + boil.dx} ${y + 46 + bob + boil.dy}) scale(${s * squashX} ${s * squashY}) rotate(${rotate + sway + boil.rot}) translate(-46 -46)`}
      stroke={INK}
      strokeWidth="2.2"
      strokeLinejoin="round"
    >
      <ellipse cx="46" cy="96" rx={dance ? 18 : 24} ry="4.5" fill={INK} opacity=".11" stroke="none" />
      {dance && (
        <>
          <Arm x1={16} y1={48} x2={-10} y2={8 + Math.sin(beatAng) * 12} bend={-12} color={GEMINI_BLUE} />
          <Arm x1={76} y1={48} x2={102} y2={6 - Math.sin(beatAng) * 12} bend={14} color={GEMINI_BLUE} />
        </>
      )}
      {thinking && (
        <g transform={`translate(46 ${-8 + Math.sin(t * 7) * 3})`}>
          <circle cx="0" cy="0" r="10" fill={GOLD} opacity=".35" stroke="none" />
          <Star x={0} y={0} r={9} fill={GOLD} />
        </g>
      )}
      {/* Iconic Gemini 4-point star silhouette */}
      <path
        d="M46 3 C51 25 67 39 90 46 C67 53 51 67 46 89 C41 67 25 53 2 46 C25 39 41 25 46 3 Z"
        fill="url(#gemini-body)"
      />
      <path d="M46 13 C50 26 60 36 74 42" fill="none" stroke="#dbe4ff" strokeWidth="2.4" strokeLinecap="round" opacity=".82" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${30 + i * 5} 58 l-4 10`} stroke="#4554a6" strokeWidth="1" opacity=".2" />
      ))}
      {mood === 'think' ? (
        <>
          <circle cx="35" cy="45" r="3.4" fill={INK} stroke="none" />
          <circle cx="57" cy="45" r="3.4" fill={INK} stroke="none" />
          <path d="M30 37 l9 2 M52 39 l9 -2" fill="none" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : mood === 'wow' ? (
        <>
          <circle cx="35" cy="45" r="4.2" fill="#fffdf5" strokeWidth="2" />
          <circle cx="57" cy="45" r="4.2" fill="#fffdf5" strokeWidth="2" />
          <circle cx="35.5" cy="45" r="1.8" fill={INK} stroke="none" />
          <circle cx="57.5" cy="45" r="1.8" fill={INK} stroke="none" />
          <ellipse cx="46" cy="56" rx="4" ry="5" fill="#e58c9b" strokeWidth="1.6" />
        </>
      ) : mood === 'wink' ? (
        <>
          <ellipse cx="35" cy="46" rx="3" ry="6.2" fill={INK} stroke="none" />
          <circle cx="34" cy="43.5" r="1.3" fill="white" stroke="none" />
          <path d="M51 47 Q57 38 63 47" fill="none" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <path d="M30 47 Q35 37 41 47 M51 47 Q57 37 63 47" fill="none" strokeWidth="3" strokeLinecap="round" />
      )}
      {mood !== 'wow' && <path d="M41 55 Q46 60 51 55" fill="none" strokeWidth="2.1" strokeLinecap="round" />}
      <ellipse cx="27" cy="53" rx="6" ry="3.2" fill="#f19aa9" stroke="none" opacity=".62" />
      <ellipse cx="65" cy="53" rx="6" ry="3.2" fill="#f19aa9" stroke="none" opacity=".62" />
      {glasses && (
        <g transform="translate(21 37) rotate(-4)">
          <path d="M0 0 H52 L47 12 H34 L26 4 L19 12 H5 Z" fill={INK} strokeWidth="1.8" />
          <path d="M9 3 l-4 5 m8 -5 l-4 5 m26 -5 l-4 5 m8 -5 l-4 5" stroke="#faf6e9" strokeWidth="1.4" />
        </g>
      )}
    </g>
  );
};

/**
 * Mascot 2: Antigravity (AGY) — built directly from the OFFICIAL Google Antigravity soaring "A" arch mark!
 * Features Google 4-color warm paper gradient, expressive face on the soaring apex,
 * anti-gravity floating lift ripples underneath the arch, and 120 BPM groove physics!
 */
export const AntigravityBot = ({
  x = 0,
  y = 0,
  s = 1,
  t = 0,
  mood = 'focus',
  dance = false,
  glasses = false,
  zeroG = false,
  rotate = 0,
  sx = 1,
  sy = 1,
  frame,
}: {
  x?: number;
  y?: number;
  s?: number;
  t?: number;
  mood?: 'happy' | 'focus' | 'oops' | 'wink';
  dance?: boolean;
  glasses?: boolean;
  zeroG?: boolean;
  rotate?: number;
  sx?: number;
  sy?: number;
  frame?: number;
}) => {
  const beatAng = t * Math.PI * 2;
  const sway = dance ? Math.sin(beatAng + 0.4) * 10 : Math.sin(t * 2.8 + 1.1) * 2.4;
  const hop = dance ? -Math.abs(Math.sin(beatAng)) * 18 : Math.sin(t * 3.4 + 0.7) * (zeroG ? 7.5 : 4.2);
  const liftLagY = dance ? Math.abs(Math.sin(beatAng - 0.45)) * 7 : Math.sin(t * 3.4 - 0.5) * (zeroG ? 5 : 2.5);
  const squashX = (dance ? 1 + 0.09 * Math.cos(beatAng * 2) : 1) * sx;
  const squashY = (dance ? 1 - 0.09 * Math.cos(beatAng * 2) : 1) * sy;
  const boil = frame !== undefined ? boilAt(frame, 23, 0.72) : { dx: 0, dy: 0, rot: 0 };

  return (
    <g
      transform={`translate(${x + 48 + boil.dx} ${y + 48 + hop + boil.dy}) scale(${s * squashX} ${s * squashY}) rotate(${rotate + sway + boil.rot}) translate(-48 -48)`}
      stroke={INK}
      strokeWidth="2.2"
      strokeLinejoin="round"
    >
      {/* Floating anti-gravity lift wave lines underneath the hollow A-arch */}
      <g transform={`translate(0 ${liftLagY})`} fill="none" strokeLinecap="round">
        <ellipse cx="48" cy="96" rx={dance ? 22 : 28} ry="4.5" fill={INK} opacity=".10" stroke="none" />
        <path
          d="M32 82 Q48 73 64 82"
          stroke={AGY_BLUE}
          strokeWidth="2.6"
          opacity={0.45 + 0.4 * Math.sin(t * 7.5)}
        />
        <path
          d="M38 90 Q48 84 58 90"
          stroke={zeroG ? GOLD : AGY_GREEN}
          strokeWidth="2.2"
          opacity={0.4 + 0.45 * Math.cos(t * 7.5)}
        />
      </g>

      {dance && (
        <>
          <Arm x1={22} y1={52} x2={-6} y2={14 + Math.sin(beatAng) * 12} bend={-14} color={AGY_BLUE} />
          <Arm x1={74} y1={52} x2={102} y2={12 - Math.sin(beatAng) * 12} bend={14} color={AGY_CORAL} />
        </>
      )}

      {/* OFFICIAL Google Antigravity soaring "A" arch scaled cleanly into 0..96 space */}
      <g transform="translate(0 -2) scale(4.0)">
        <path
          d={AGY_LOGO_PATH}
          fill="url(#agy-grad)"
          stroke={INK}
          strokeWidth="0.62"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>

      {/* Subtle cream gloss arc & pencil texture */}
      <path d="M40 18 Q48 11 56 18" fill="none" stroke="#fffef6" strokeWidth="2.6" strokeLinecap="round" opacity=".78" />
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${20 + i * 5} 62 l-3 9`} stroke="#2b5bb8" strokeWidth="1" opacity=".2" />
      ))}

      {/* Cute cream visor badge nestled on the upper arch so eyes pop clearly on any gradient! */}
      <rect x="26" y="25" width="44" height="24" rx="10" fill="#fffdf6ee" stroke={INK} strokeWidth="1.9" />

      {/* Eyes */}
      {mood === 'focus' ? (
        <>
          <path d="M33 33 l7 2.2 M63 33 l-7 2.2" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="38" cy="39" r="2.5" fill={INK} stroke="none" />
          <circle cx="58" cy="39" r="2.5" fill={INK} stroke="none" />
        </>
      ) : mood === 'oops' ? (
        <>
          <path d="M34 34 l7 7 m0 -7 l-7 7 M55 34 l7 7 m0 -7 l-7 7" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : mood === 'wink' ? (
        <>
          <ellipse cx="38" cy="37" rx="2.7" ry="5.2" fill={INK} stroke="none" />
          <circle cx="37" cy="35" r="1.1" fill="white" stroke="none" />
          <path d="M52 38 Q57 31 62 38" fill="none" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <path d="M33 39 Q38 30 43 39 M53 39 Q58 30 63 39" fill="none" strokeWidth="2.9" strokeLinecap="round" />
      )}

      {/* Rosy cheeks */}
      {(mood === 'happy' || mood === 'wink') && (
        <>
          <ellipse cx="31" cy="43" rx="4.2" ry="2.2" fill="#e88792" stroke="none" opacity=".68" />
          <ellipse cx="65" cy="43" rx="4.2" ry="2.2" fill="#e88792" stroke="none" opacity=".68" />
        </>
      )}

      {/* Cool tilted sunglasses during Drop & Ending */}
      {glasses && (
        <g transform="translate(23 29) rotate(-4)">
          <path d="M0 0 H50 L45 12 H33 L25 4 L18 12 H6 Z" fill={INK} strokeWidth="1.7" />
          <path d="M9 3 l-4 5 m8 -5 l-4 5 m25 -5 l-4 5 m8 -5 l-4 5" stroke="#faf6e9" strokeWidth="1.4" />
        </g>
      )}
    </g>
  );
};
