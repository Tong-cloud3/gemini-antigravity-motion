import React from 'react';
import { ArtTile } from './Artwork';
import {
  AGY_BLUE,
  AGY_CORAL,
  AGY_GREEN,
  AGY_TEAL,
  AntigravityBot,
  AntigravityLogo,
  Arm,
  Box,
  GEMINI_BLUE,
  GEMINI_SOFT,
  GeminiStar,
  GOLD,
  INK,
  Label,
  MusicNote,
  SAGE,
  Star,
  Sticker,
} from './Drawing';
import {
  clamp,
  CUT_SEQ,
  ease,
  easeOutBack,
  easeOutCubic,
  evalLeapingGrab,
  FilmState,
  impactRing,
  lerp,
  MODULE_GRABS,
  ModuleKind,
  progress,
  seed,
  SKILL_GRABS,
  SLIDERS,
  TIMING,
  TYPING_FIX,
} from '../timeline';
import { WAVEFORM_BARS } from '../waveform';

/** Hand-drawn animated scissors held by Antigravity during Cut #1 & Cut #2. */
const HandScissors = ({ x, y, open = 0.5, rotate = 0 }: { x: number; y: number; open?: number; rotate?: number }) => {
  const ang = 10 + open * 28;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
      <g transform={`rotate(${-ang})`}>
        <path d="M-2 -3 L32 -7 L26 2 L-2 2 Z" fill="#f7f9fc" />
        <path d="M2 -2 L27 -5" stroke={AGY_BLUE} strokeWidth="1.8" />
        <circle cx="-13" cy="-8" r="8" fill="none" stroke={AGY_CORAL} strokeWidth="4.2" />
        <circle cx="-13" cy="-8" r="8" fill="none" stroke={INK} strokeWidth="1.6" />
      </g>
      <g transform={`rotate(${ang})`}>
        <path d="M-2 3 L32 7 L26 -2 L-2 -2 Z" fill="#e6ecf2" />
        <circle cx="-13" cy="8" r="8" fill="none" stroke={AGY_CORAL} strokeWidth="4.2" />
        <circle cx="-13" cy="8" r="8" fill="none" stroke={INK} strokeWidth="1.6" />
      </g>
      <circle cx="0" cy="0" r="3.2" fill={GOLD} />
    </g>
  );
};

/** Burst of hand-drawn cut sparks along a vertical seam. */
const CutSparks = ({ x, y, p, color = GOLD }: { x: number; y: number; p: number; color?: string }) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <g opacity={1 - p * p}>
      <path d={`M${x} ${y - 42} V${y + 44}`} stroke="#fffef5" strokeWidth={Math.max(1, (1 - p) * 9)} strokeLinecap="round" />
      <path d={`M${x} ${y - 44} V${y + 46}`} stroke={color} strokeWidth={Math.max(1, (1 - p) * 4)} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = -Math.PI * 0.8 + (i / 5) * Math.PI * 1.6 + (i % 2 ? 0.2 : -0.15);
        const dist = 10 + p * (36 + (i % 3) * 14);
        return <Star key={i} x={x + Math.cos(a) * dist} y={y + Math.sin(a) * dist} r={Math.max(2, (1 - p) * 7.5)} fill={i % 2 ? GOLD : '#fffef5'} />;
      })}
    </g>
  );
};

/** Punchy radial shockwave + speed lines + star explosion when an editing effect SLAMS into a seam! */
const ImpactBurst = ({ x, y, p, color = GEMINI_BLUE }: { x: number; y: number; p: number; color?: string }) => {
  if (p <= 0 || p >= 1) return null;
  const fade = 1 - p * p;
  return (
    <g opacity={fade}>
      {p < 0.2 && <circle cx={x} cy={y} r={30 * (1 - p * 3)} fill="#fffef2" opacity="0.85" />}
      <circle cx={x} cy={y} r={14 + p * 48} fill="none" stroke={color} strokeWidth={Math.max(1, (1 - p) * 5.2)} />
      <circle cx={x} cy={y} r={8 + p * 30} fill="none" stroke={GOLD} strokeWidth={Math.max(0.8, (1 - p) * 3.2)} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const r1 = 14 + p * 22;
        const r2 = 24 + p * 52;
        return (
          <path
            key={i}
            d={`M${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1} L${x + Math.cos(a) * r2} ${y + Math.sin(a) * r2}`}
            stroke={i % 2 ? GOLD : color}
            strokeWidth={Math.max(1.2, (1 - p) * 3.8)}
            strokeLinecap="round"
          />
        );
      })}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.6;
        const d = 16 + p * 48;
        return <Star key={i} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d} r={Math.max(2, (1 - p) * 8.5)} fill={i % 2 ? GOLD : '#fffdf5'} />;
      })}
    </g>
  );
};

/** Hand-drawn comic smoke puff cloud + shards when deleted BUG block explodes mid-air! */
const ComicPoof = ({ x, y, p, frame }: { x: number; y: number; p: number; frame: number }) => {
  if (p <= 0 || p >= 1) return null;
  const expand = easeOutBack(Math.min(1, p * 1.8));
  const fade = 1 - Math.pow(Math.max(0, (p - 0.35) / 0.65), 1.4);
  const puffs = [
    [-22, -10, 22],
    [18, -14, 24],
    [-16, 14, 20],
    [22, 12, 21],
    [0, -20, 19],
    [0, 4, 26],
  ];
  return (
    <g transform={`translate(${x} ${y})`} opacity={fade}>
      <g transform={`scale(${0.45 + expand * 0.72})`}>
        {puffs.map(([px, py, pr], i) => (
          <circle
            key={i}
            cx={px * (0.7 + p * 0.8)}
            cy={py * (0.7 + p * 0.8)}
            r={pr * (1 - p * 0.25)}
            fill={i % 2 ? '#fffdf5' : '#f9e3da'}
            stroke={INK}
            strokeWidth="2.1"
          />
        ))}
      </g>
      {Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * Math.PI * 2 + 0.3;
        const dist = 24 + p * (55 + seed(i + 40) * 32);
        const fx = Math.cos(ang) * dist;
        const fy = Math.sin(ang) * dist + p * p * 22;
        return i % 2 === 0 ? (
          <rect
            key={i}
            x={fx - 5}
            y={fy - 4}
            width="10"
            height="8"
            rx="1.5"
            fill={i % 4 === 0 ? AGY_CORAL : GOLD}
            stroke={INK}
            strokeWidth="1.3"
            transform={`rotate(${p * 260 + i * 45} ${fx} ${fy})`}
          />
        ) : (
          <path key={i} d={`M${fx - 5} ${fy - 5} l10 10 m0 -10 l-10 10`} stroke={AGY_CORAL} strokeWidth="2.4" strokeLinecap="round" />
        );
      })}
      {p < 0.78 && <Sticker x={0} y={-28 - p * 18} text="噗!" fill="#ffebe6" size={32} rotate={8} frame={frame} channel={4} />}
    </g>
  );
};

export const Toolbar = ({ s }: { s: FilmState }) => {
  const sec = Math.floor(s.t);
  const frames = Math.floor((s.t - sec) * 30);
  const deploying = s.t >= TIMING.deploy.press && s.t < TIMING.deploy.done;
  const deployed = s.t >= TIMING.deploy.done;
  const btnScale = 1 + impactRing(s.t, TIMING.deploy.press, 14, 38) * 0.1;
  const popIn = easeOutBack(clamp((s.t - 0.45) / 0.3));
  return (
    <g>
      <Box x={26} y={14} w={1228} h={42} fill="#fcfaf4" r={10} />
      <g opacity={clamp((s.t - 0.44) / 0.2)}>
        {['#de8587', '#edcf77', '#94be99'].map((c, i) => (
          <circle key={c} cx={44 + i * 16} cy="34" r={4.6 * Math.min(1, popIn)} fill={c} stroke={INK} strokeWidth="1" />
        ))}
        {/* Official Gemini Star + Official Google Antigravity Soaring-A Logo! */}
        <Star x={98} y={34} r={10.5} fill="url(#gemini-body)" />
        <AntigravityLogo x={112} y={22} size={23} strokeWidth={1.3} />
        <Label x={144} y={40} size={19}>
          gemini-antigravity_最终版_一遍过.app
        </Label>
        <Box x={566} y={18} w={148} h={33} fill="#393730" r={7} />
        <Label x={640} y={40} anchor="middle" size={19} fill="#f7f0e4">
          00:00:{String(sec).padStart(2, '0')}:{String(frames).padStart(2, '0')}
        </Label>
        <Label x={732} y={39} size={13} fill="#8f8c80">
          · 双人同步中
        </Label>
        <Box x={984} y={21} w={66} h={27} fill="#efeadc" r={7} sw={1.6} />
        <Label x={1017} y={39} anchor="middle" size={14}>
          1080p
        </Label>
        <g transform={`translate(1151 34.5) scale(${btnScale}) translate(-1151 -34.5)`}>
          <Box
            x={1062}
            y={18}
            w={178}
            h={33}
            fill={!deploying && !deployed ? AGY_BLUE : deploying ? '#f7ebc8' : '#9ec5aa'}
            r={8}
          />
          {/* Live animated progress fill sweeping inside the Deploy button! */}
          {deploying && (
            <rect
              x="1064"
              y="20"
              width={Math.max(6, 174 * s.exportProgress)}
              height="29"
              rx="6.5"
              fill={GOLD}
              opacity="0.92"
            />
          )}
          <Label x={1151} y={41} anchor="middle" size={17} fill={!deploying && !deployed ? 'white' : INK} weight={700}>
            {!deploying && !deployed
              ? '↑ 一键部署'
              : deploying
              ? `构建中 ${Math.round(s.exportProgress * 99)}%`
              : '已上线 ✓'}
          </Label>
        </g>
      </g>
    </g>
  );
};

export const SkillIcon = ({ index, x, y, s = 1 }: { index: number; x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {index === 0 ? (
      <>
        <path d="M-12 8 L0 -12 L13 8 Z" fill="none" stroke={GEMINI_BLUE} strokeWidth="4" />
        <circle cx="0" cy="-12" r="5" fill={GOLD} />
        <circle cx="-12" cy="8" r="5" fill="#fffdf6" />
        <circle cx="13" cy="8" r="5" fill={AGY_TEAL} />
      </>
    ) : index === 1 ? (
      <>
        <path d="M0 -17 L15 -11 V3 C15 12 7 16 0 19 C-7 16 -15 12 -15 3 V-11 Z" fill="#d8f0df" />
        <path d="M-7 1 L-1 7 L9 -6" fill="none" stroke={SAGE} strokeWidth="3.6" />
      </>
    ) : index === 2 ? (
      <>
        <rect x="-16" y="-12" width="32" height="24" rx="5" fill="#b7b0dc" />
        <path d="M-10 4 Q-3 -9 3 4 T12 -2" fill="none" stroke="#fffef6" strokeWidth="2.8" />
      </>
    ) : index === 3 ? (
      <>
        <circle cx="-3" cy="-4" r="12" fill="#e8f3f4" />
        <path d="M6 6 l12 12" stroke={AGY_CORAL} strokeWidth="6" />
        <path d="M-7 -4 l3 3 6 -6" fill="none" stroke={INK} strokeWidth="2.2" />
      </>
    ) : index === 4 ? (
      <>
        <rect x="-15" y="-13" width="30" height="26" rx="5" fill={GOLD} />
        <path d="M-8 6 V-4 M-2 8 V-8 M4 5 V-3 M10 7 V-6" stroke={INK} strokeWidth="2.6" />
      </>
    ) : (
      <>
        <path d="M0 -16 C8 -8 10 4 6 12 H-6 C-10 4 -8 -8 0 -16 Z" fill={AGY_TEAL} />
        <circle cx="0" cy="-2" r="3.5" fill="#fffdf5" />
        <path d="M-4 13 L0 19 L4 13" fill={GOLD} />
      </>
    )}
  </g>
);

const MODULE_LABELS: Record<ModuleKind, string> = {
  plan: '规划.md',
  code: '核心代码.ts',
  motion: 'UI动效.tsx',
  live: '成品演示.mp4',
};

export const Sidebar = ({ s }: { s: FilmState }) => (
  <g>
    <Box x={26} y={66} w={254} h={314} fill="#faf7ef" />
    {['蓝图', '技能', '调试'].map((word, i) => (
      <g key={word}>
        <Box x={38 + i * 80} y={76} w={73} h={25} r={5} fill={s.tab === i ? GOLD : '#f0ece2'} sw={1.5} />
        <Label x={74 + i * 80} y={94} anchor="middle" size={16} fill={s.tab === i ? INK : '#989285'}>
          {word}
        </Label>
      </g>
    ))}
    {s.tab === 0 ? (
      <>
        {(['plan', 'code', 'motion', 'live'] as ModuleKind[]).map((kind, i) => {
          const x = 39 + (i % 2) * 123;
          const y = 112 + Math.floor(i / 2) * 99;
          const g = MODULE_GRABS[i];
          const activeDrag = s.t >= g.start + 0.14 && s.t <= g.slam;
          const cardPop = easeOutBack(clamp((s.t - (TIMING.opening.panelsIn + i * 0.06)) / 0.24));
          return (
            <g
              key={kind}
              transform={`translate(${x + 54} ${y + 34}) scale(${Math.max(0.01, cardPop)}) translate(${-(x + 54)} ${-(y + 34)})`}
            >
              <Box x={x} y={y} w={109} h={67} fill="white" r={6} />
              <ArtTile x={x + 2} y={y + 2} w={105} h={63} kind={kind} />
              <rect x={x + 70} y={y + 49} width="36" height="16" rx="4" fill="#302d2796" />
              <Label x={x + 88} y={y + 61} size={10.5} fill="white" anchor="middle">
                {['Gem', 'AGY', 'Gem', 'AGY'][i]}
              </Label>
              <Label x={x + 54} y={y + 84} size={13.5} anchor="middle">
                {MODULE_LABELS[kind]}
              </Label>
              {activeDrag && (
                <rect
                  x={x - 4}
                  y={y - 4}
                  width="117"
                  height="75"
                  rx="8"
                  fill="none"
                  stroke={i % 2 === 0 ? GEMINI_BLUE : AGY_BLUE}
                  strokeWidth="3.4"
                />
              )}
            </g>
          );
        })}
        {['导入需求', '挂接工具'].map((txt, i) => (
          <g key={txt}>
            <rect
              x={39 + i * 123}
              y="309"
              width="109"
              height="48"
              rx="6"
              fill="none"
              stroke="#c3bcaf"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <Label x={93 + i * 123} y={341} anchor="middle" size={28} fill="#a9a596">
              ＋
            </Label>
            <Label x={93 + i * 123} y={373} anchor="middle" size={12.5} fill="#aaa596">
              {txt}
            </Label>
          </g>
        ))}
      </>
    ) : s.tab === 1 ? (
      <>
        {['架构设计', '自动测试', '动效引擎', '代码审查', '声音合成', '一键部署'].map((name, i) => {
          const x = 40 + (i % 2) * 122;
          const y = 113 + Math.floor(i / 2) * 85;
          const sg = i < 3 ? SKILL_GRABS[i] : null;
          const isPicked = sg ? s.t >= sg.start + 0.18 && s.t <= sg.slam : false;
          const liftScale = isPicked ? 1.08 : 1;
          return (
            <g
              key={name}
              transform={`translate(${x + 54} ${y + 31}) scale(${liftScale}) translate(${-(x + 54)} ${-(y + 31)})`}
            >
              <Box
                x={x}
                y={y}
                w={108}
                h={62}
                r={5}
                fill={['#d6ddf7', '#d6eee0', '#e5ddf5', '#d6eaf3', '#f7e8bc', '#f5dcd4'][i]}
                sw={isPicked ? 2.8 : 1.7}
                stroke={isPicked ? (i === 1 ? SAGE : GEMINI_BLUE) : INK}
              />
              <SkillIcon index={i} x={x + 54} y={y + 30} s={0.78} />
              <Label x={x + 54} y={y + 77} anchor="middle" size={13.5}>
                {name}
              </Label>
            </g>
          );
        })}
      </>
    ) : (
      <>
        {['#fff3d2', '#dff2ed', '#313752'].map((color, i) => (
          <g key={color}>
            <Box x={40} y={112 + i * 85} w={226} h={76} fill={color} sw={1.7} />
            <Label x={49} y={128 + i * 85} size={10.5} fill={i === 2 ? '#b8c3eb' : '#9b9586'}>
              {['测试贴纸', '反重力标', '构建状态'][i]}
            </Label>
            {i === 0 ? (
              <Sticker x={153} y={163} text="全部通过" size={24} />
            ) : i === 1 ? (
              <>
                <Box x={86} y={221} w={134} h={34} r={16} fill="#fffdf6" stroke={AGY_BLUE} sw={1.9} />
                <Label x={153} y={244} size={21} anchor="middle" fill={AGY_BLUE} weight={700}>
                  0g 丝滑!
                </Label>
              </>
            ) : (
              <>
                <Label x={153} y={331} size={22} anchor="middle" fill="#9cb0f0" stroke="#7f95e3" strokeWidth="6" opacity=".3">
                  LIVE 1080p
                </Label>
                <Label x={153} y={331} size={22} anchor="middle" fill="#fffdf6" weight={700}>
                  LIVE 1080p
                </Label>
              </>
            )}
          </g>
        ))}
      </>
    )}
  </g>
);

export const ParamsPanel = ({ s }: { s: FilmState }) => {
  const t = s.t;
  const overshoot = s.speedBoost > 1.72;
  const rows = [
    {
      name: '舞台星光',
      val: s.thinkGlow,
      text: `${Math.round(s.thinkGlow * 100)}%`,
      color: GEMINI_BLUE,
      active: t >= SLIDERS.thinkStart - 0.1 && t < SLIDERS.thinkEnd + 0.14,
      warn: false,
    },
    {
      name: '色彩氛围',
      val: clamp(s.speedBoost / 2.2),
      text: `${s.speedBoost.toFixed(1)}x`,
      color: overshoot ? AGY_CORAL : AGY_TEAL,
      active: t >= SLIDERS.speedStart - 0.1 && t < SLIDERS.speedSettle + 0.12,
      warn: overshoot,
    },
    {
      name: '动效弹性',
      val: s.bouncePunch,
      text: `${Math.round(s.bouncePunch * 100)}%`,
      color: AGY_CORAL,
      active: t >= SLIDERS.bounceStart - 0.08 && t < SLIDERS.bounceEnd + 0.12,
      warn: false,
    },
    {
      name: '重力系数',
      val: clamp(s.gravity),
      text: `${s.gravity.toFixed(1)}g`,
      color: GOLD,
      active: t >= SLIDERS.gravityStart - 0.08 && t < 19.95,
      warn: false,
    },
  ];
  return (
    <g>
      <Box x={1000} y={66} w={254} h={314} fill="#faf7ef" />
      <Label x={1016} y={94} size={20}>
        双人调优
      </Label>
      <Star x={1112} y={87} r={8.5} fill="url(#gemini-body)" />
      <AntigravityLogo x={1126} y={76} size={20} strokeWidth={1.3} />
      <path d="M1016 111 H1240" stroke="#aaa79c" strokeWidth="1" />
      {rows.map((r, i) => {
        const y = 155 + i * 60;
        const floatY = i === 3 && s.gravity < 0.25 ? Math.sin(s.settledT * 5) * 2.5 : 0;
        const kx = 1018 + 215 * r.val;
        const valColor = r.warn
          ? AGY_CORAL
          : i === 3 && s.gravity < 0.25
          ? AGY_BLUE
          : r.active
          ? r.color
          : '#77786e';
        const valBold = r.warn || r.active || (i === 3 && s.gravity < 0.25);
        return (
          <g key={r.name} transform={`translate(0 ${floatY})`}>
            {r.active && (
              <rect
                x="1008"
                y={y - 38}
                width="238"
                height="50"
                rx="8"
                fill={r.warn ? '#fdeae5' : '#fffdf5'}
                stroke={r.color}
                strokeWidth="1.6"
                strokeOpacity="0.62"
              />
            )}
            <Label x={1016} y={y - 21} size={16.5} weight={r.active ? 700 : 400}>
              {r.name}
            </Label>
            <Label x={1238} y={y - 21} size={14} anchor="end" fill={valColor} weight={valBold ? 700 : 400}>
              {r.text}
            </Label>
            <rect x="1018" y={y - 3} width="215" height="7" rx="3.5" fill="#e2e0d6" stroke={INK} strokeWidth="1.3" />
            <rect x="1018" y={y - 2} width={Math.max(4, 215 * r.val)} height="5" rx="2.5" fill={r.color} />
            {r.active && <circle cx={kx} cy={y} r="14.5" fill={r.color} opacity="0.22" />}
            <circle cx={kx} cy={y} r={r.active ? 10.6 : 9} fill="#fffdf6" stroke={INK} strokeWidth={r.active ? 2.1 : 1.8} />
            <circle cx={kx} cy={y} r={r.active ? 3.2 : 2.2} fill={r.color} />
          </g>
        );
      })}
    </g>
  );
};

// ===== Exact Timeline Geometry Constants =====
const X0 = 96;
const W0 = 168;
const X1 = X0 + W0 + 3; // 267
const W1_GOOD = 122;    // ends at 389
const W_BUG = 124;      // 389 .. 513
const CUT_X1 = X1 + W1_GOOD; // 389
const CUT_X2 = CUT_X1 + W_BUG; // 513
const W2 = 168;
const W3 = 198;

export const AgentTimeline = ({ s }: { s: FilmState }) => {
  const t = s.t;
  const cut2Nudge = s.cut2 > 0.3 ? (1 - s.rippleSnap) * 5 * progress(t, CUT_SEQ.cut2 + 0.04, CUT_SEQ.cut2 + 0.18) : 0;
  // Physical seam recoil when Skill badges SLAM in!
  const s1Recoil = impactRing(t, SKILL_GRABS[0].slam, 16, 40) * 6.5;
  const s2Recoil = impactRing(t, SKILL_GRABS[1].slam, 16, 40) * 6.5;
  const s3Recoil = impactRing(t, SKILL_GRABS[2].slam, 16, 40) * 6.5;

  const x2 = lerp(CUT_X2 + 3 + cut2Nudge, CUT_X1 + 3, s.rippleSnap) + s2Recoil;
  const x3 = x2 + W2 + 3 + s3Recoil;

  const snapSx = 1 - s.snapBounce * 0.09;
  const snapSy = 1 + s.snapBounce * 0.1;
  const playheadX = s.playheadX;

  const bugDetached = s.cut1 > 0.35;
  const showVoidSlot = t >= CUT_SEQ.throwStart && s.rippleSnap < 0.96;

  // True Antigravity clip levitation (19.0s -> 23.6s)!
  const antiG = (1 - s.gravity) * (1 - progress(t, 23.4, 23.85));
  const liftOf = (idx: number) =>
    antiG > 0.02 ? -antiG * (5.5 + 3.2 * Math.sin(s.settledT * 4.4 + idx * 1.35)) : 0;

  // Beat 8 Build Laser Scanner state
  const isScanning = t >= TIMING.deploy.press && t < TIMING.deploy.done;
  const scanDone = t >= TIMING.deploy.done;
  const clipVerified = (cx: number) => scanDone || (isScanning && playheadX >= cx);
  const phSec = Math.max(0, s.editingPosition);
  const phTag = `0:${Math.floor(phSec).toString().padStart(2, '0')}.${Math.floor((phSec % 1) * 10)}`;

  return (
    <g>
      <Box x={26} y={392} w={1228} h={310} fill="#faf8f0" />
      <path d="M96 433 H1238" stroke="#55564c" strokeWidth="1.3" />
      {Array.from({ length: 65 }, (_, i) => (
        <g key={i}>
          <path d={`M${96 + i * 17} 433 v${i % 4 === 0 ? -17 : -7}`} stroke="#a7a496" strokeWidth="1" />
          {i % 8 === 0 && (
            <Label x={96 + i * 17} y={413} size={13} fill="#77796e" anchor="middle">
              0:{String(i / 4).padStart(2, '0')}
            </Label>
          )}
        </g>
      ))}
      <rect x="95" y="441" width="1144" height="29" rx="4" fill="#eeece4" />
      <rect x="95" y="481" width="1144" height="70" rx="4" fill="#edeae3" />
      <rect x="95" y="563" width="1144" height="45" rx="4" fill="#efede7" />

      {/* Track headers: Official Gemini Star / Official Google Antigravity Arch / Music Note */}
      <Box x={38} y={442} w={39} h={28} fill={GEMINI_SOFT} r={5} sw={1.8} />
      <Star x={57.5} y={456} r={9} fill="url(#gemini-body)" />
      <Box x={38} y={481} w={39} h={68} fill="#eef4fd" r={5} sw={1.8} />
      <AntigravityLogo x={45} y={503} size={25} strokeWidth={1.3} />
      <Box x={38} y={563} w={39} h={41} fill="#e4dff0" r={5} sw={1.8} />
      <Label x={57} y={591} size={26} anchor="middle" weight={700}>
        ♪
      </Label>

      {/* Empty dashed void slot where BUG was ripped out */}
      {showVoidSlot && (
        <g opacity={1 - s.rippleSnap * 0.7}>
          <rect
            x={CUT_X1 + 4}
            y="485"
            width={Math.max(4, x2 - CUT_X1 - 8)}
            height="61"
            rx="5"
            fill="#f4e7e2"
            stroke={AGY_CORAL}
            strokeWidth="1.8"
            strokeDasharray="6 5"
          />
          {x2 - CUT_X1 > 68 && (
            <Label x={(CUT_X1 + x2) / 2} y={521} size={13} anchor="middle" fill={AGY_CORAL} opacity=".85">
              空缺合拢 ◀
            </Label>
          )}
        </g>
      )}

      {/* Block 0: 规划.md (with 0.0g Anti-Gravity levitation & Beat 8 verified check!) */}
      {t >= MODULE_GRABS[0].slam && (
        <g>
          {antiG > 0.05 && <ellipse cx={X0 + W0 / 2} cy="552" rx={W0 * 0.4} ry="3.5" fill={INK} opacity={0.12 * antiG} />}
          <g
            transform={`translate(${X0 - s1Recoil * 0.5 + W0 / 2} ${515 + liftOf(0)}) scale(${1 + impactRing(t, MODULE_GRABS[0].slam, 13, 36) * 0.12} ${1 - impactRing(t, MODULE_GRABS[0].slam, 13, 36) * 0.13}) translate(${-(X0 - s1Recoil * 0.5 + W0 / 2)} -515)`}
          >
            <Box x={X0 - s1Recoil * 0.5} y={482} w={W0} h={67} fill={GEMINI_BLUE} r={5} sw={2} />
            {[0, 1, 2].map((k) => (
              <ArtTile key={k} x={X0 - s1Recoil * 0.5 + 2 + k * ((W0 - 4) / 3)} y={484} w={(W0 - 4) / 3} h={63} kind="plan" />
            ))}
            <rect x={X0 - s1Recoil * 0.5 + 5} y="486" width="58" height="16" rx="7" fill="#fffdf5" stroke="#999182" strokeWidth=".7" />
            <Label x={X0 - s1Recoil * 0.5 + 10} y={498} size={10.5}>
              规划.md
            </Label>
            {clipVerified(X0 + W0 / 2) && (
              <g transform={`translate(${X0 + W0 - 15} 495)`}>
                <circle r="8.5" fill={SAGE} stroke="#fffdf5" strokeWidth="1.6" />
                <Label x={0} y={4} size={11} anchor="middle" fill="#fffdf5" weight={700}>
                  ✓
                </Label>
              </g>
            )}
          </g>
        </g>
      )}

      {/* Block 1: 核心代码.ts */}
      {t >= MODULE_GRABS[1].slam && (
        <g>
          {antiG > 0.05 && <ellipse cx={X1 + W1_GOOD / 2} cy="552" rx={W1_GOOD * 0.38} ry="3.5" fill={INK} opacity={0.12 * antiG} />}
          <g
            transform={`translate(${X1 + s1Recoil * 0.5 + W1_GOOD / 2} ${515 + liftOf(1)}) scale(${1 + impactRing(t, MODULE_GRABS[1].slam, 13, 36) * 0.11} ${1 - impactRing(t, MODULE_GRABS[1].slam, 13, 36) * 0.12}) translate(${-(X1 + s1Recoil * 0.5 + W1_GOOD / 2)} -515)`}
          >
            {(() => {
              const bx = X1 + s1Recoil * 0.5;
              const w1Cur = bugDetached ? W1_GOOD : W1_GOOD + W_BUG;
              return (
                <>
                  <Box x={bx} y={482} w={w1Cur} h={67} fill={AGY_TEAL} r={5} sw={2} />
                  {Array.from({ length: bugDetached ? 2 : 4 }, (_, k) => (
                    <ArtTile
                      key={k}
                      x={bx + 2 + k * ((w1Cur - 4) / (bugDetached ? 2 : 4))}
                      y={484}
                      w={(w1Cur - 4) / (bugDetached ? 2 : 4)}
                      h={63}
                      kind="code"
                    />
                  ))}
                  <rect x={bx + 5} y="486" width="76" height="16" rx="7" fill="#fffdf5" stroke="#999182" strokeWidth=".7" />
                  <Label x={bx + 10} y={498} size={10.5}>
                    核心代码.ts
                  </Label>
                  {clipVerified(bx + W1_GOOD / 2) && (
                    <g transform={`translate(${bx + W1_GOOD - 14} 495)`}>
                      <circle r="8.5" fill={SAGE} stroke="#fffdf5" strokeWidth="1.6" />
                      <Label x={0} y={4} size={11} anchor="middle" fill="#fffdf5" weight={700}>
                        ✓
                      </Label>
                    </g>
                  )}
                </>
              );
            })()}
          </g>
        </g>
      )}

      {/* Block 2 & Block 3 */}
      {t >= MODULE_GRABS[2].slam && (
        <g transform={`translate(${x2} 515) scale(${snapSx} ${snapSy}) translate(${-x2} -515)`}>
          {antiG > 0.05 && <ellipse cx={x2 + W2 / 2} cy="552" rx={W2 * 0.4} ry="3.5" fill={INK} opacity={0.12 * antiG} />}
          <g
            transform={`translate(${x2 + W2 / 2} ${515 + liftOf(2)}) scale(${1 + impactRing(t, MODULE_GRABS[2].slam, 13, 36) * 0.12} ${1 - impactRing(t, MODULE_GRABS[2].slam, 13, 36) * 0.13}) translate(${-(x2 + W2 / 2)} -515)`}
          >
            <Box x={x2} y={482} w={W2} h={67} fill="#a49cd6" r={5} sw={2} />
            {[0, 1, 2].map((k) => (
              <ArtTile key={k} x={x2 + 2 + k * ((W2 - 4) / 3)} y={484} w={(W2 - 4) / 3} h={63} kind="motion" />
            ))}
            <rect x={x2 + 5} y="486" width="76" height="16" rx="7" fill="#fffdf5" stroke="#999182" strokeWidth=".7" />
            <Label x={x2 + 10} y={498} size={10.5}>
              UI动效.tsx
            </Label>
            {clipVerified(x2 + W2 / 2) && (
              <g transform={`translate(${x2 + W2 - 15} 495)`}>
                <circle r="8.5" fill={SAGE} stroke="#fffdf5" strokeWidth="1.6" />
                <Label x={0} y={4} size={11} anchor="middle" fill="#fffdf5" weight={700}>
                  ✓
                </Label>
              </g>
            )}
          </g>
          {t >= MODULE_GRABS[3].slam && (
            <>
              {antiG > 0.05 && <ellipse cx={x3 + W3 / 2} cy="552" rx={W3 * 0.4} ry="3.5" fill={INK} opacity={0.12 * antiG} />}
              <g
                transform={`translate(${x3 + W3 / 2} ${515 + liftOf(3)}) scale(${1 + impactRing(t, MODULE_GRABS[3].slam, 13, 36) * 0.12} ${1 - impactRing(t, MODULE_GRABS[3].slam, 13, 36) * 0.13}) translate(${-(x3 + W3 / 2)} -515)`}
              >
                <Box x={x3} y={482} w={W3} h={67} fill={AGY_CORAL} r={5} sw={2} />
                {[0, 1, 2].map((k) => (
                  <ArtTile key={k} x={x3 + 2 + k * ((W3 - 4) / 3)} y={484} w={(W3 - 4) / 3} h={63} kind="live" />
                ))}
                <rect x={x3 + 5} y="486" width="84" height="16" rx="7" fill="#fffdf5" stroke="#999182" strokeWidth=".7" />
                <Label x={x3 + 10} y={498} size={10.5}>
                  成品演示.mp4
                </Label>
                {clipVerified(x3 + W3 / 2) && (
                  <g transform={`translate(${x3 + W3 - 15} 495)`}>
                    <circle r="8.5" fill={SAGE} stroke="#fffdf5" strokeWidth="1.6" />
                    <Label x={0} y={4} size={11} anchor="middle" fill="#fffdf5" weight={700}>
                      ✓
                    </Label>
                  </g>
                )}
              </g>
            </>
          )}
        </g>
      )}

      {/* Module landing impact bursts in Beat 2 */}
      {[180, 390, 600, 786].map((mx, i) => (
        <ImpactBurst key={i} x={mx} y={515} p={clamp((t - MODULE_GRABS[i].slam) / 0.34)} color={i % 2 === 0 ? GEMINI_BLUE : AGY_BLUE} />
      ))}

      {/* Dashed cut guide lines on exact seams */}
      {t >= CUT_SEQ.bugAlert && t < CUT_SEQ.throwStart + 0.04 && (
        <g opacity={progress(t, CUT_SEQ.bugAlert, CUT_SEQ.bugAlert + 0.3)}>
          <path d={`M${CUT_X1} 472 V560`} stroke="#d44d42" strokeWidth="2.2" strokeDasharray="5 4" />
          <path d={`M${CUT_X2} 472 V560`} stroke="#d44d42" strokeWidth="2.2" strokeDasharray="5 4" />
          <path d={`M${CUT_X1 - 6} 471 h12 l-6 8 Z`} fill="#d44d42" />
          <path d={`M${CUT_X2 - 6} 471 h12 l-6 8 Z`} fill="#d44d42" />
        </g>
      )}
      {t >= CUT_SEQ.snapSlam && <path d={`M${CUT_X1 + 1.5} 483 V549`} stroke={INK} strokeWidth="2.5" />}

      {/* 3 Skill connector circles snapped onto seams with EXPLOSIVE shockwaves & 8fps boiling stickers! */}
      {[
        { t0: SKILL_GRABS[0].slam, x: X1, col: GEMINI_BLUE, tag: SKILL_GRABS[0].tag },
        { t0: SKILL_GRABS[1].slam, x: CUT_X1 + 3, col: SAGE, tag: SKILL_GRABS[1].tag },
        { t0: SKILL_GRABS[2].slam, x: CUT_X1 + 3 + W2 + 3, col: '#9a7be0', tag: SKILL_GRABS[2].tag },
      ].map((item, i) => {
        if (t < item.t0) return null;
        const pop = easeOutBack(clamp((t - item.t0) / 0.2));
        const burstP = clamp((t - item.t0) / 0.44);
        return (
          <g key={i}>
            <ImpactBurst x={item.x} y={519} p={burstP} color={item.col} />
            <g transform={`translate(${item.x} 519) scale(${pop}) translate(${-item.x} -519)`}>
              <circle cx={item.x} cy="519" r="15.5" fill="#fffdf4" stroke={INK} strokeWidth="1.9" />
              <SkillIcon index={i} x={item.x} y={519} s={0.52} />
            </g>
            {burstP < 0.85 && (
              <g transform={`translate(${item.x} ${462 - burstP * 14}) scale(${easeOutBack(Math.min(1, burstP * 3))})`}>
                <Sticker x={0} y={0} text={item.tag} fill={GOLD} size={25} rotate={i % 2 ? 8 : -8} frame={s.frame} channel={30 + i} />
              </g>
            )}
          </g>
        );
      })}

      {/* 120 BPM Real Audio Waveform Track + Vivid Rainbow Spectrum Glow on Beat 7 Drop! */}
      {t > 4.15 && (
        <g opacity={progress(t, 4.15, 4.55)}>
          <Box x={96} y={565} w={1136} h={38} fill={s.dropActive ? '#f2ecfa' : '#eae3f5'} r={5} sw={1.6} />
          <Label x={104} y={578} size={11} fill="#5e547a">
            ♪ duo_funk_120bpm.m4a
          </Label>
          {WAVEFORM_BARS.map((amp, i) => {
            const x = 100 + i * (1126 / WAVEFORM_BARS.length);
            const nearHead = Math.abs(x - playheadX) < 38;
            const dropWave = s.dropActive ? 0.55 + 0.45 * Math.sin(s.settledT * 14 + i * 0.28) : 1;
            const boost = s.dropActive ? (1.15 + s.beatPulse * 0.65) * dropWave : nearHead ? 1 + s.beatPulse * 0.35 : 1;
            const h = Math.min(31, (4 + amp * 20) * boost);
            const dropColors = [GEMINI_BLUE, AGY_BLUE, AGY_GREEN, GOLD, AGY_CORAL];
            return (
              <path
                key={i}
                d={`M${x} ${586 - h / 2} v${h}`}
                stroke={s.dropActive ? dropColors[i % dropColors.length] : nearHead ? AGY_CORAL : '#9b8fc4'}
                strokeWidth={s.dropActive ? '1.9' : '1.5'}
              />
            );
          })}
        </g>
      )}

      {/* Gemini spec / test verification bar on Track 1 */}
      {t > TYPING_FIX.start && (
        <g>
          <Box x={x2 + 3} y={443} w={168} h={26} fill={s.captionFixed ? '#d4eed8' : GOLD} r={5} sw={1.5} />
          <Label x={x2 + 11} y={461} size={13} fill={INK}>
            {s.captionFixed ? '✓ ' : 'T '}
            {s.captionText}
          </Label>
        </g>
      )}

      {/* Beat 8: Translucent Verified Build Scan Veil behind Laser Playhead */}
      {(isScanning || scanDone) && (
        <rect
          x={X0}
          y="440"
          width={Math.max(0, playheadX - X0)}
          height="168"
          rx="4"
          fill={scanDone ? '#6ea56e' : '#4a89f3'}
          opacity={scanDone ? 0.08 : 0.12}
          pointerEvents="none"
        />
      )}

      {/* Beat 5: Hand-drawn swirling UNDO arrow (↺) zipping backward as Ctrl+Z rewinds playhead! */}
      {t >= TYPING_FIX.ctrlZSlam && t < TYPING_FIX.retypeStart + 0.15 && (
        <g opacity={1 - clamp((t - TYPING_FIX.ctrlZSlam) / 0.55)}>
          <path
            d="M558 468 C544 434 504 430 480 456"
            fill="none"
            stroke={AGY_CORAL}
            strokeWidth="4.2"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - clamp((t - TYPING_FIX.ctrlZSlam) / 0.22)}
          />
          <path
            d="M477 444 L478 459 L493 456"
            fill="none"
            stroke={AGY_CORAL}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Precision Playhead (smooth, zero teleports! Transforms into Golden-Cyan Build Laser in Beat 8!) */}
      <g>
        {/* Subtle vertical glow halo */}
        <path
          d={`M${playheadX} 418 V624`}
          stroke={isScanning ? AGY_BLUE : '#e45870'}
          strokeWidth={isScanning ? '9' : '6'}
          opacity={isScanning ? '0.28' : '0.16'}
          strokeLinecap="round"
        />
        <path
          d={`M${playheadX} 418 V624`}
          stroke={isScanning ? GOLD : '#e45870'}
          strokeWidth={isScanning ? '3.0' : '2.4'}
          strokeLinecap="round"
        />
        {/* Playhead pointer cap */}
        <path
          d={`M${playheadX - 7} 404 h14 v11 l-7 7 -7 -7 Z`}
          fill={isScanning ? GOLD : '#e55c74'}
          stroke={INK}
          strokeWidth="1.5"
        />
        {/* Crisp live playhead timecode pill tracking ruler scale! */}
        <g transform={`translate(${clamp(playheadX, 126, 1196)} 394)`}>
          <rect x="-24" y="-11" width="48" height="17" rx="5" fill={isScanning ? AGY_BLUE : '#393730'} stroke={INK} strokeWidth="1.1" />
          <Label x={0} y={1} size={10} anchor="middle" fill="#fffdf5" weight={700}>
            {isScanning ? `${Math.round(s.exportProgress * 99)}%` : phTag}
          </Label>
        </g>
      </g>

      {/* Beat Drop 120 BPM pulsing golden markers */}
      {t > TIMING.drop.start && (
        <g opacity={progress(t, TIMING.drop.start, TIMING.drop.start + 0.35)}>
          {Array.from({ length: 33 }, (_, i) => {
            const pulseY = s.dropActive ? -s.beatPulse * (i % 2 === 0 ? 6.5 : 3.0) : 0;
            return (
              <path
                key={i}
                transform={`translate(0 ${pulseY})`}
                d={`M${97 + i * 34} 615 l6 12 6 -12 Z`}
                fill={i % 2 === 0 ? GOLD : AGY_CORAL}
                stroke={INK}
                strokeWidth="1"
              />
            );
          })}
          <g transform={`translate(1178 584) scale(${1 + (s.dropActive ? s.beatPulse * 0.1 : 0)}) translate(-1178 -584)`}>
            <Box x={1118} y={566} w={120} h={36} fill={GOLD} r={6} />
            <Label x={1178} y={590} anchor="middle" size={16.5} weight={700}>
              ▽ 齐步卡点
            </Label>
          </g>
        </g>
      )}

      <path d="M50 676 h7 m10 0 h86 m14 -4 v8 m-4 -4 h8" stroke="#b6b3a8" strokeWidth="1.2" />
      <circle cx="107" cy="676" r="4" fill="#fffdf9" stroke="#b6b3a8" />
      <Label x={1230} y={678} size={11.5} fill="#9e998d" anchor="end">
        模块 4 · 120 BPM 同步 · {s.gravity < 0.2 ? '0.0g 反重力' : `已裁减 ${(s.rippleSnap * 1.9).toFixed(1)}s`}
      </Label>
    </g>
  );
};

/**
 * Dual-hero choreography v4:
 * - Agile LEAPING grabs right next to the sidebar (zero 450px stick-arms!)
 * - Expressive open/clenched mitten hands & velocity-curved whip arms
 * - Side-by-side Beat 6 & Beat 8 beside ParamsPanel & Deploy (NEVER crossing the phone!)
 * - Authentic 0.0g zero-gravity levitation + floating hand-drawn music notes in Beat 7!
 */
export const DuoActors = ({ s }: { s: FilmState }) => {
  const t = s.t;
  const hitstopT = s.hitstop ? Math.floor(s.frame / 2) * (2 / 30) : s.settledT;

  // --- Base Home Positions including curved Beat 1 entrance (0.95s -> 1.50s)! ---
  const gemEnter = easeOutBack(clamp((t - 0.92) / 0.56));
  const agyEnter = easeOutBack(clamp((t - 0.96) / 0.54));

  let agyX = t < 1.52 ? lerp(42, 134, agyEnter) : 134;
  let agyY = t < 1.52 ? lerp(650, 424, agyEnter) : 424;
  let agyRot = t < 1.52 ? lerp(-24, 0, agyEnter) : 0;
  let agySx = 1;
  let agySy = 1;

  let gemX = t < 1.5 ? lerp(-90, 336, gemEnter) : 336;
  let gemY = t < 1.5 ? lerp(180, 418, gemEnter) - Math.sin(clamp((t - 0.92) / 0.56) * Math.PI) * 55 : 418;
  let gemRot = t < 1.5 ? lerp(26, 0, gemEnter) : 0;
  let gemSx = 1;
  let gemSy = 1;

  // Beat 1.4 (1.58 - 1.92s): Cute high-five lean-in spark centered on exact 1.75s!
  const hiFive = t >= 1.58 && t < 1.94 ? Math.sin(clamp((t - 1.58) / 0.36) * Math.PI) : 0;
  if (hiFive > 0) {
    agyX += hiFive * 22;
    agyRot += hiFive * 10;
    gemX -= hiFive * 22;
    gemRot -= hiFive * 10;
  }

  // Beat 3 positioning (AGY glides close to CUT_X1 & CUT_X2 so scissors cut feels tactile!)
  if (t >= 5.15 && t < 7.95) {
    gemX = lerp(336, 266, progress(t, 5.15, 5.55));
    gemY = lerp(418, 392, progress(t, 5.15, 5.55));
  } else if (t >= 7.95 && t < 8.22) {
    gemX = lerp(266, 336, progress(t, 7.95, 8.2));
    gemY = lerp(392, 418, progress(t, 7.95, 8.2));
  }
  if (t >= 5.8 && t < CUT_SEQ.cut1) {
    const w = progress(t, 5.8, CUT_SEQ.cut1);
    agyX = lerp(134, 248, w);
    agyY = lerp(424, 434, w);
    agyRot = -12 * w;
  } else if (t >= CUT_SEQ.cut1 && t < CUT_SEQ.snapSlam) {
    agyX = lerp(248, 314, progress(t, CUT_SEQ.cut1, CUT_SEQ.throwStart));
    agyY = 428 - Math.sin(clamp((t - CUT_SEQ.throwStart) / 0.34) * Math.PI) * 18;
    agyRot = t < CUT_SEQ.grab ? 10 : -9;
  } else if (t >= CUT_SEQ.snapSlam && t < 8.22) {
    agyX = lerp(314, 134, progress(t, CUT_SEQ.snapSlam, 8.15));
    agyY = 424;
  } else if (t >= TYPING_FIX.ctrlZSlam - 0.22 && t < TYPING_FIX.ctrlZSlam + 0.65) {
    // Beat 5: Jump & SLAM Ctrl+Z!
    const jumpUp = progress(t, TYPING_FIX.ctrlZSlam - 0.22, TYPING_FIX.ctrlZSlam - 0.04);
    const slamDown = progress(t, TYPING_FIX.ctrlZSlam - 0.04, TYPING_FIX.ctrlZSlam + 0.06);
    const rebound = progress(t, TYPING_FIX.ctrlZSlam + 0.22, TYPING_FIX.ctrlZSlam + 0.56);
    agyY = 424 - jumpUp * 32 + slamDown * 38 - rebound * 6;
    if (t >= TYPING_FIX.ctrlZSlam && t < TYPING_FIX.ctrlZSlam + 0.16) {
      agySx = 1.18;
      agySy = 0.82;
    }
  } else if (t >= 15.3 && t < 20.0) {
    // Beat 6: BOTH mascots fly right beside the right ParamsPanel (wide-open space x=846, ZERO crossing over phone!)
    const fly = easeOutBack(clamp((t - 15.3) / 0.45));
    const zeroLift = (1 - s.gravity) * 44; // True 0.0g zero-gravity levitation!
    const floatWave = (1 - s.gravity) * Math.sin(t * 4.5) * 9;
    gemX = lerp(336, 846, fly) + (1 - s.gravity) * Math.cos(t * 3.1) * 10;
    gemY = lerp(418, 124, fly) - zeroLift + floatWave;
    gemRot = (1 - s.gravity) * Math.sin(t * 3.8) * 9;

    agyX = lerp(134, 848, fly) - (1 - s.gravity) * Math.cos(t * 3.4) * 10;
    agyY = lerp(424, 248, fly) - zeroLift - floatWave;
    agyRot = (1 - s.gravity) * Math.cos(t * 3.6) * -10;
  } else if (t >= 20.0 && t < 23.5) {
    // Beat 7: 120 BPM Zero-G Orbit Dance right across the timeline stage!
    const enterDrop = easeOutCubic(clamp((t - 20.0) / 0.48));
    const orbit = (t - 20.0) * Math.PI * 1.15;
    gemX = lerp(846, 515, enterDrop) + Math.sin(orbit) * 26;
    gemY = lerp(80, 442, enterDrop) - 14 + Math.cos(orbit * 2) * 12;
    agyX = lerp(848, 720, enterDrop) - Math.sin(orbit) * 26;
    agyY = lerp(204, 444, enterDrop) - 16 - Math.cos(orbit * 2) * 12;
  } else if (t >= 23.5) {
    // Beat 8: Fly right into open corridor beside top-right Deploy button (zero overlap with Phone or ParamsPanel!)
    const flyDeploy = easeOutBack(clamp((t - 23.5) / 0.44));
    gemX = lerp(515, 796, flyDeploy);
    gemY = lerp(430, 198, flyDeploy);
    agyX = lerp(720, 898, flyDeploy);
    agyY = lerp(430, 92, flyDeploy);
  }

  // --- Evaluate Agile LEAPING Grabs for Beat 2 (4 modules) & Beat 4 (3 Skills)! ---
  let gemTarget: { pos: [number, number]; bendX: number; bendY: number; grip: boolean } | null = null;
  let agyTarget: { pos: [number, number]; bendX: number; bendY: number; grip: boolean } | null = null;
  let grabBurstPos: { x: number; y: number; p: number; color: string } | null = null;
  let draggedModule: {
    idx: number;
    pos: [number, number];
    scale: number;
    rot: number;
    ghosts: Array<{ x: number; y: number; rot: number; op: number }>;
  } | null = null;
  let draggedSkill: {
    idx: number;
    pos: [number, number];
    scale: number;
    rot: number;
    ghosts: Array<{ x: number; y: number; rot: number; op: number }>;
  } | null = null;
  let scissorsPose: { x: number; y: number; open: number; rot: number } | null = null;

  // Beat 2: 4 modules slamming on EXACT 120 BPM quarter-notes (2.50, 3.00, 3.50, 4.00s)!
  const modDrops: Array<[number, number]> = [
    [180, 515],
    [390, 515],
    [600, 515],
    [786, 515],
  ];
  for (let i = 0; i < 4; i++) {
    const g = MODULE_GRABS[i];
    const pickup: [number, number] = [94 + (i % 2) * 123, 146 + Math.floor(i / 2) * 99];
    const isGem = g.actor === 'gem';
    const home: [number, number] = isGem ? [336, 418] : [134, 424];
    const shOff: [number, number] = isGem ? [42, 46] : [52, 44];
    const res = evalLeapingGrab(t, g.start, g.slam, g.end, home, pickup, modDrops[i], shOff, 64);
    if (res) {
      if (isGem) {
        gemX = res.actorPos[0];
        gemY = res.actorPos[1];
        gemRot = res.bodyRot;
        gemSx = res.bodySx;
        gemSy = res.bodySy;
        if (res.hand) gemTarget = { pos: res.hand, bendX: res.armBendX, bendY: res.armBendY, grip: res.grip };
      } else {
        agyX = res.actorPos[0];
        agyY = res.actorPos[1];
        agyRot = res.bodyRot;
        agySx = res.bodySx;
        agySy = res.bodySy;
        if (res.hand) agyTarget = { pos: res.hand, bendX: res.armBendX, bendY: res.armBendY, grip: res.grip };
      }
      if (res.grabPop > 0) grabBurstPos = { x: pickup[0], y: pickup[1], p: res.grabPop, color: isGem ? GEMINI_BLUE : AGY_BLUE };
      if (res.carrying) {
        draggedModule = { idx: i, pos: res.cardPos, scale: res.cardScale, rot: res.cardRot, ghosts: res.ghosts };
      }
    }
  }

  // Beat 4: 3 Editing Skills slamming on EXACT whole beats (9.00, 10.00, 11.00s)!
  const skillPickups: Array<[number, number]> = [
    [94, 144],
    [216, 144],
    [94, 229],
  ];
  const skillDrops: Array<[number, number]> = [
    [X1, 519],
    [CUT_X1 + 3, 519],
    [CUT_X1 + 3 + W2 + 3, 519],
  ];
  for (let i = 0; i < 3; i++) {
    const g = SKILL_GRABS[i];
    const isGem = g.actor === 'gem';
    const home: [number, number] = isGem ? [336, 418] : [134, 424];
    const shOff: [number, number] = isGem ? [42, 46] : [52, 44];
    const res = evalLeapingGrab(t, g.start, g.slam, g.end, home, skillPickups[i], skillDrops[i], shOff, 86);
    if (res) {
      if (isGem) {
        gemX = res.actorPos[0];
        gemY = res.actorPos[1];
        gemRot = res.bodyRot;
        gemSx = res.bodySx;
        gemSy = res.bodySy;
        if (res.hand) gemTarget = { pos: res.hand, bendX: res.armBendX, bendY: res.armBendY, grip: res.grip };
      } else {
        agyX = res.actorPos[0];
        agyY = res.actorPos[1];
        agyRot = res.bodyRot;
        agySx = res.bodySx;
        agySy = res.bodySy;
        if (res.hand) agyTarget = { pos: res.hand, bendX: res.armBendX, bendY: res.armBendY, grip: res.grip };
      }
      if (res.grabPop > 0) grabBurstPos = { x: skillPickups[i][0], y: skillPickups[i][1], p: res.grabPop, color: i === 1 ? SAGE : GEMINI_BLUE };
      if (res.carrying) {
        draggedSkill = { idx: i, pos: res.cardPos, scale: res.cardScale, rot: res.cardRot, ghosts: res.ghosts };
      }
    }
  }

  // Beat 3: Gemini points at bug -> AGY double-cuts close-up -> flings BUG!
  if (t >= CUT_SEQ.bugAlert && t < CUT_SEQ.cut1 - 0.1) {
    const rp = easeOutCubic(clamp((t - CUT_SEQ.bugAlert) / 0.22));
    gemTarget = { pos: [lerp(gemX + 46, 438, rp), lerp(gemY + 46, 494, rp)], bendX: -10, bendY: -20, grip: false };
  }
  if (t >= 5.88 && t < CUT_SEQ.cut1) {
    const w = easeOutCubic(clamp((t - 5.88) / 0.34));
    const sx = lerp(agyX + 56, CUT_X1, w);
    const sy = lerp(agyY + 42, 462, w);
    agyTarget = { pos: [sx, sy], bendX: 12, bendY: -22, grip: true };
    scissorsPose = { x: sx, y: sy, open: 0.92, rot: 78 };
  } else if (t >= CUT_SEQ.cut1 && t < CUT_SEQ.cut2) {
    const cp = progress(t, CUT_SEQ.cut1, CUT_SEQ.cut1 + 0.18);
    const sy = lerp(460, 558, cp);
    agyTarget = { pos: [CUT_X1, sy], bendX: 14, bendY: -12, grip: true };
    scissorsPose = { x: CUT_X1, y: sy, open: Math.max(0, 1 - cp * 2.4), rot: 90 };
  } else if (t >= CUT_SEQ.cut2 && t < CUT_SEQ.grab) {
    const cp = progress(t, CUT_SEQ.cut2, CUT_SEQ.cut2 + 0.18);
    const sy = lerp(460, 560, cp);
    agyTarget = { pos: [CUT_X2, sy], bendX: 18, bendY: -14, grip: true };
    scissorsPose = { x: CUT_X2, y: sy, open: Math.max(0, 1 - cp * 2.4), rot: 95 };
  } else if (t >= CUT_SEQ.grab && t < CUT_SEQ.poof) {
    const fp = clamp((t - CUT_SEQ.throwStart) / 0.24);
    const ret = ease((t - (CUT_SEQ.throwStart + 0.24)) / 0.16);
    const fx = lerp(455, 535, fp);
    const fy = lerp(518, 410, fp);
    agyTarget = {
      pos: [lerp(fx, agyX + 56, ret), lerp(fy, agyY + 44, ret)],
      bendX: 18 * (1 - ret),
      bendY: -28 * (1 - ret),
      grip: fp < 0.72,
    };
  }

  // Beat 6: Close-up nimble slider arms right beside ParamsPanel (NEVER crossing the phone!)
  if (t >= SLIDERS.thinkStart - 0.1 && t < SLIDERS.thinkEnd + 0.2) {
    const rIn = easeOutCubic(clamp((t - (SLIDERS.thinkStart - 0.1)) / 0.16));
    const rOut = ease(clamp((t - (SLIDERS.thinkEnd + 0.02)) / 0.18));
    const tx = 1018 + 215 * s.thinkGlow;
    gemTarget = {
      pos: [lerp(lerp(gemX + 56, tx, rIn), gemX + 56, rOut), lerp(lerp(gemY + 42, 155, rIn), gemY + 42, rOut)],
      bendX: 8,
      bendY: -16,
      grip: rIn > 0.75 && rOut < 0.2,
    };
  } else if (t >= SLIDERS.bounceStart - 0.08 && t < SLIDERS.bounceEnd + 0.14) {
    const rIn = easeOutCubic(clamp((t - (SLIDERS.bounceStart - 0.08)) / 0.15));
    const rOut = ease(clamp((t - (SLIDERS.bounceEnd - 0.02)) / 0.16));
    const tx = 1018 + 215 * s.bouncePunch;
    gemTarget = {
      pos: [lerp(lerp(gemX + 56, tx, rIn), gemX + 56, rOut), lerp(lerp(gemY + 48, 275, rIn), gemY + 48, rOut)],
      bendX: 10,
      bendY: 16,
      grip: rIn > 0.75 && rOut < 0.2,
    };
  }

  if (t >= SLIDERS.speedStart - 0.1 && t < SLIDERS.speedSettle + 0.14) {
    const rIn = easeOutCubic(clamp((t - (SLIDERS.speedStart - 0.1)) / 0.15));
    const rOut = ease(clamp((t - (SLIDERS.speedSettle - 0.02)) / 0.16));
    const tx = 1018 + 215 * clamp(s.speedBoost / 2.2);
    agyTarget = {
      pos: [lerp(lerp(agyX + 62, tx, rIn), agyX + 62, rOut), lerp(lerp(agyY + 38, 215, rIn), agyY + 38, rOut)],
      bendX: 10,
      bendY: -14,
      grip: rIn > 0.75 && rOut < 0.2,
    };
  } else if (t >= SLIDERS.gravityStart - 0.08 && t < 19.96) {
    const rIn = easeOutCubic(clamp((t - (SLIDERS.gravityStart - 0.08)) / 0.14));
    const rOut = ease(clamp((t - 19.82) / 0.14));
    const tx = 1018 + 215 * clamp(s.gravity);
    agyTarget = {
      pos: [lerp(lerp(agyX + 62, tx, rIn), agyX + 62, rOut), lerp(lerp(agyY + 44, 335, rIn), agyY + 44, rOut)],
      bendX: 12,
      bendY: 18,
      grip: rIn > 0.75 && rOut < 0.2,
    };
  }

  // Beat 8: Close-up nimble Deploy press right beside top-right button!
  if (t >= TIMING.deploy.press - 0.24 && t < TIMING.deploy.press + 0.48) {
    const rIn = easeOutCubic(clamp((t - (TIMING.deploy.press - 0.24)) / 0.22));
    const rOut = ease(clamp((t - (TIMING.deploy.press + 0.2)) / 0.26));
    agyTarget = {
      pos: [
        lerp(lerp(agyX + 62, 1142, rIn), agyX + 62, rOut),
        lerp(lerp(agyY + 34, 38, rIn), agyY + 34, rOut),
      ],
      bendX: 12,
      bendY: -22,
      grip: rIn > 0.8 && rOut < 0.15,
    };
  }

  const agyMood = t < 4.7 ? 'wink' : t < 6.0 ? 'oops' : t < 15.5 ? 'focus' : t >= 17.28 && t < 17.78 ? 'oops' : 'happy';
  const gemMood = t < 4.7 ? 'happy' : t < 6.3 ? 'wow' : t < 15.5 ? 'think' : 'happy';
  const isDancing = t >= TIMING.drop.start && t < TIMING.drop.end;
  const keyPress = t >= TYPING_FIX.ctrlZSlam - 0.02 && t < TYPING_FIX.ctrlZSlam + 0.42 ? 10 * Math.sin(clamp((t - (TYPING_FIX.ctrlZSlam - 0.02)) / 0.36) * Math.PI) : 0;

  // Signature FX #1: Gemini <-> Antigravity Neural Sync Tether during active duo handoffs!
  const tetherActive =
    (t >= 2.2 && t <= 4.15) ||
    (t >= CUT_SEQ.bugAlert && t <= CUT_SEQ.cut2 + 0.15) ||
    (t >= 8.35 && t <= 11.15) ||
    (t >= SLIDERS.thinkStart && t <= SLIDERS.gravityEnd);
  const gxC = gemX + 46;
  const gyC = gemY + 42;
  const axC = agyX + 48;
  const ayC = agyY + 36;
  const tetherMidX = (gxC + axC) / 2;
  const tetherMidY = Math.min(gyC, ayC) - 34;

  return (
    <g opacity={clamp((t - 0.88) / 0.15) * (1 - s.ending)}>
      {/* Signature FX #1: Gemini <-> AGY Neural Sync Tether (SPEC -> EXEC data packets!) */}
      {tetherActive && (
        <g opacity="0.78">
          <path
            d={`M${gxC} ${gyC} Q${tetherMidX} ${tetherMidY} ${axC} ${ayC}`}
            fill="none"
            stroke={GEMINI_BLUE}
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeDashoffset={-t * 44}
            strokeLinecap="round"
          />
          {[0, 1, 2].map((pi) => {
            const u = (t * 1.65 + pi / 3) % 1;
            const omt = 1 - u;
            const px = omt * omt * gxC + 2 * omt * u * tetherMidX + u * u * axC;
            const py = omt * omt * gyC + 2 * omt * u * tetherMidY + u * u * ayC;
            return (
              <g key={pi} transform={`translate(${px} ${py})`}>
                <circle r={4.8 - pi * 0.5} fill={pi === 1 ? GOLD : '#fffdf5'} stroke={pi === 1 ? INK : AGY_BLUE} strokeWidth="1.4" />
              </g>
            );
          })}
        </g>
      )}
      {/* Beat 7: Subtle stage spotlight beams sweeping to 120 BPM! */}
      {isDancing && (
        <g opacity={0.18 + s.beatPulse * 0.12}>
          <path d={`M555 610 L${470 + Math.sin(t * 4) * 35} 375 H${640 + Math.sin(t * 4) * 35} Z`} fill={GEMINI_BLUE} />
          <path d={`M765 610 L${680 - Math.sin(t * 4) * 35} 375 H${850 - Math.sin(t * 4) * 35} Z`} fill={GOLD} />
        </g>
      )}

      {/* High-five spark + popping comic "GO!" sticker in Beat 1.4! */}
      {hiFive > 0.45 && (
        <g>
          <Arm x1={agyX + 68} y1={agyY + 40} x2={258} y2={446} bend={6} color={AGY_BLUE} />
          <Arm x1={gemX + 22} y1={gemY + 46} x2={268} y2={446} bend={-6} color={GEMINI_BLUE} />
          <Star x={263} y={432} r={11.5 * hiFive} fill={GOLD} />
          <Star x={248} y={422} r={6.5 * hiFive} fill="#fffdf5" />
          <Star x={278} y={422} r={6.5 * hiFive} fill={GEMINI_BLUE} />
        </g>
      )}
      {t >= 1.66 && t < 2.02 && (() => {
        const pop = easeOutBack(clamp((t - 1.66) / 0.14));
        const fade = 1 - clamp((t - 1.90) / 0.12);
        const ringP = clamp((t - 1.68) / 0.28);
        return (
          <g opacity={fade}>
            {ringP > 0 && ringP < 1 && (
              <circle
                cx={263}
                cy={432}
                r={10 + ringP * 34}
                fill="none"
                stroke={GOLD}
                strokeWidth={Math.max(1.2, (1 - ringP) * 3.4)}
                opacity={1 - ringP}
              />
            )}
            <g transform={`translate(268 ${410 - pop * 6}) scale(${Math.max(0.01, pop)})`}>
              <path
                d="M-38 -16 L-48 -23 M36 -18 L46 -25 M0 -30 L0 -40"
                stroke={GOLD}
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity={0.9}
              />
              <Sticker x={0} y={0} text="GO!" fill={GOLD} size={29} rotate={-7} frame={s.frame} channel={14} />
            </g>
          </g>
        );
      })()}

      {/* Tactile Grab-Pop ring at sidebar when grabbing a card or skill! */}
      {grabBurstPos && (
        <g opacity={1 - grabBurstPos.p}>
          <circle
            cx={grabBurstPos.x}
            cy={grabBurstPos.y}
            r={18 + grabBurstPos.p * 28}
            fill="none"
            stroke={grabBurstPos.color}
            strokeWidth={3.6 * (1 - grabBurstPos.p)}
          />
          {[0, 1, 2, 3].map((k) => {
            const a = (k / 4) * Math.PI * 2 + 0.4;
            const d = 16 + grabBurstPos!.p * 26;
            return <Star key={k} x={grabBurstPos!.x + Math.cos(a) * d} y={grabBurstPos!.y + Math.sin(a) * d} r={5.5 * (1 - grabBurstPos!.p)} fill={GOLD} />;
          })}
        </g>
      )}

      {/* Stretchy velocity-bent Bezier arms with open/clenched mitten hands! */}
      {gemTarget && (
        <Arm
          x1={gemX + 46}
          y1={gemY + 46}
          x2={gemTarget.pos[0]}
          y2={gemTarget.pos[1]}
          bend={gemTarget.bendX}
          bendY={gemTarget.bendY}
          color={GEMINI_BLUE}
          grip={gemTarget.grip}
        />
      )}
      {agyTarget && (
        <Arm
          x1={agyX + 54}
          y1={agyY + 42}
          x2={agyTarget.pos[0]}
          y2={agyTarget.pos[1]}
          bend={agyTarget.bendX}
          bendY={agyTarget.bendY}
          color={AGY_BLUE}
          grip={agyTarget.grip}
        />
      )}

      {/* Dragged module with silky motion-smear ghosts! */}
      {draggedModule && (
        <>
          {draggedModule.ghosts.map((gh, gi) => (
            <g key={gi} opacity={gh.op} transform={`translate(${gh.x} ${gh.y}) rotate(${gh.rot}) scale(${0.92 - gi * 0.08})`}>
              <rect x="-36" y="-20" width="72" height="43" rx="5" fill={GOLD} stroke={INK} strokeWidth="1.2" />
            </g>
          ))}
          <g
            transform={`translate(${draggedModule.pos[0]} ${draggedModule.pos[1]}) rotate(${draggedModule.rot}) scale(${draggedModule.scale})`}
          >
            <Box x={-36} y={-20} w={72} h={43} r={4} fill={GOLD} sw={1.7} />
            <ArtTile
              x={-34}
              y={-18}
              w={68}
              h={39}
              kind={(['plan', 'code', 'motion', 'live'] as ModuleKind[])[draggedModule.idx]}
            />
          </g>
        </>
      )}

      {/* Dragged Skill badge with vivid anime whip-smear trail! */}
      {draggedSkill && (
        <>
          {draggedSkill.ghosts.map((gh, gi) => (
            <g key={gi} opacity={gh.op} transform={`translate(${gh.x} ${gh.y}) scale(${0.92 - gi * 0.1})`}>
              <circle cx="0" cy="0" r="19" fill={draggedSkill!.idx === 1 ? '#ccefd8' : '#d5ddf8'} stroke={INK} strokeWidth="1.2" />
            </g>
          ))}
          <g
            transform={`translate(${draggedSkill.pos[0]} ${draggedSkill.pos[1]}) rotate(${draggedSkill.rot}) scale(${draggedSkill.scale})`}
          >
            <circle cx="0" cy="0" r="20" fill="#fffdf2" stroke={INK} strokeWidth="2.1" />
            <SkillIcon index={draggedSkill.idx} x={0} y={0} s={0.72} />
          </g>
        </>
      )}

      {/* Hand-drawn scissors mounted on AGY's hand tip */}
      {scissorsPose && (
        <HandScissors x={scissorsPose.x} y={scissorsPose.y} open={scissorsPose.open} rotate={scissorsPose.rot} />
      )}

      {/* Slider highlight halo */}
      {t >= SLIDERS.thinkStart - 0.1 && t < 19.95 && (gemTarget || agyTarget) && (
        <circle
          cx={(gemTarget ?? agyTarget)!.pos[0]}
          cy={(gemTarget ?? agyTarget)!.pos[1]}
          r="13"
          fill="none"
          stroke={GOLD}
          strokeWidth="4"
          opacity=".85"
        />
      )}

      {/* Beat 6 -> 0.0g Anti-Gravity floating sparkle rings when gravity reaches 0! */}
      {t >= SLIDERS.gravityStart + 0.15 && t < 20.1 && (
        <g opacity={clamp((1 - s.gravity) * 1.3)}>
          <ellipse cx={gemX + 46} cy={gemY + 96} rx={24 + (1 - s.gravity) * 8} ry="6" fill="none" stroke={GEMINI_BLUE} strokeWidth="2" strokeDasharray="5 4" />
          <ellipse cx={agyX + 48} cy={agyY + 96} rx={26 + (1 - s.gravity) * 8} ry="6" fill="none" stroke={AGY_GREEN} strokeWidth="2" strokeDasharray="5 4" />
          <Sticker x={888} y={368 - (1 - s.gravity) * 18} text="0g 浮空!" fill="#dff2ed" size={23} rotate={-5} frame={s.frame} channel={42} />
        </g>
      )}

      {/* Beat 8 Deploy button press burst! */}
      <ImpactBurst x={1151} y={35} p={clamp((t - TIMING.deploy.press) / 0.42)} color={GOLD} />

      {/* Dual Mascots with 8fps hand-drawn boil & 2-frame hitstop lock! */}
      <GeminiStar
        x={gemX}
        y={gemY}
        s={0.78}
        t={hitstopT}
        mood={gemMood}
        dance={isDancing}
        glasses={t >= TIMING.drop.start - 0.05}
        thinking={t >= SLIDERS.thinkStart && t < SLIDERS.thinkEnd + 0.25}
        rotate={gemRot}
        sx={gemSx}
        sy={gemSy}
        frame={s.frame}
      />
      <AntigravityBot
        x={agyX}
        y={agyY}
        s={0.82}
        t={hitstopT}
        mood={agyMood}
        dance={isDancing}
        glasses={t >= TIMING.drop.start - 0.05}
        zeroG={s.gravity < 0.35}
        rotate={agyRot}
        sx={agySx}
        sy={agySy}
        frame={s.frame}
      />

      {/* Beat 7: Hand-drawn floating Music Notes rising around the 0g dancing duo! */}
      {isDancing && (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const phase = ((t - TIMING.drop.start) * 0.9 + i * 0.37) % 1;
            const nx = 440 + i * 76 + Math.sin(t * 4 + i * 1.7) * 18;
            const ny = 472 - phase * 110;
            const op = Math.sin(phase * Math.PI) * 0.92;
            const col = [GOLD, GEMINI_BLUE, AGY_CORAL, AGY_GREEN][i % 4];
            return (
              <MusicNote
                key={i}
                x={nx}
                y={ny}
                s={0.78 + (i % 2) * 0.22}
                color={col}
                double={i % 2 === 1}
                rotate={Math.sin(t * 5 + i) * 14}
                opacity={op}
              />
            );
          })}
        </g>
      )}

      {/* Beat 3: Gemini spots bug bubble */}
      {t >= CUT_SEQ.bugAlert && t < CUT_SEQ.cut1 + 0.04 && (
        <g transform={`translate(335 398) scale(${easeOutBack(clamp((t - CUT_SEQ.bugAlert) / 0.24))})`}>
          <path
            d="M0 -40 H166 Q174 -40 174 -31 V-11 Q174 -4 162 -4 H92 L82 8 72 -4 H0 Q-8 -4 -8 -14 V-30 Q-8 -40 0 -40 Z"
            fill="#fffdf5"
            stroke={INK}
            strokeWidth="2"
          />
          <Label x={82} y={-15} size={17} anchor="middle" fill={AGY_CORAL} weight={700}>
            这里死循环啦!
          </Label>
        </g>
      )}

      {/* Beat 3: Cut #1 (咔嚓!) & Cut #2 (唰!) 8fps-boiling stickers */}
      {t >= CUT_SEQ.cut1 && t < CUT_SEQ.cut2 + 0.04 && (
        <g transform={`translate(${CUT_X1} 444) scale(${easeOutBack(clamp((t - CUT_SEQ.cut1) / 0.14))})`}>
          <Sticker x={0} y={0} text="咔嚓!" fill={GOLD} size={33} rotate={-11} frame={s.frame} channel={50} />
        </g>
      )}
      {t >= CUT_SEQ.cut2 && t < CUT_SEQ.throwStart + 0.16 && (
        <g transform={`translate(${CUT_X2 + 6} 442) scale(${easeOutBack(clamp((t - CUT_SEQ.cut2) / 0.14))})`}>
          <Sticker x={0} y={0} text="唰!" fill="#86dbd1" size={36} rotate={10} frame={s.frame} channel={51} />
        </g>
      )}

      {/* Beat 5: Chunky mechanical Ctrl+Z keycap with physical press-down depression */}
      {t >= TYPING_FIX.ctrlZSlam - 0.15 && t < TYPING_FIX.ctrlZSlam + 0.78 && (
        <g transform={`translate(${agyX - 18} 472)`}>
          <Box x={0} y={0} w={124} h={68} r={10} fill="#d4d0c1" />
          <g transform={`translate(0 ${keyPress})`}>
            <Box x={7} y={5} w={110} h={55} r={8} fill={keyPress > 3 ? '#fff3d2' : '#fffdf2'} />
            <Label x={61} y={41} size={25} anchor="middle" weight={700}>
              Ctrl+Z
            </Label>
          </g>
          {keyPress > 2 && (
            <path d="M-12 18 l-12 -8 M-10 40 h-14 M136 18 l12 -8 M134 40 h14" stroke={GOLD} strokeWidth="3.2" strokeLinecap="round" />
          )}
        </g>
      )}

      {/* Beat 5: Green rubber stamp slam + star burst */}
      {t >= TYPING_FIX.stampSlam && t < 15.45 && (
        <g transform={`translate(835 206) rotate(-12) scale(${lerp(1.5, 1.0, easeOutBack(clamp((t - TYPING_FIX.stampSlam) / 0.22)))})`}>
          <rect x="-62" y="-26" width="134" height="46" rx="5" fill="#f6f3e9ee" stroke={SAGE} strokeWidth="3.2" />
          <rect x="-57" y="-21" width="124" height="36" rx="3" fill="none" stroke={SAGE} strokeWidth="1.2" />
          <Label x={5} y={7} anchor="middle" size={24} fill={SAGE} weight={700}>
            已修正 ✓
          </Label>
          {t < TYPING_FIX.stampSlam + 0.42 && (
            <>
              <Star x={-72} y={-24} r={7} fill={GOLD} />
              <Star x={82} y={-20} r={6} fill={SAGE} />
              <Star x={74} y={28} r={6.5} fill={GOLD} />
            </>
          )}
        </g>
      )}

      {/* Beat 7: Drop celebration sticker pulsing to 120 BPM with 8fps boil! */}
      {t > TIMING.drop.start + 0.08 && t < TIMING.drop.end - 0.15 && (
        <g transform={`translate(262 444) scale(${1 + s.beatPulse * 0.14}) translate(-262 -444)`}>
          <Sticker x={262} y={444} text="默契拉满!" fill={GOLD} size={36} rotate={-7} frame={s.frame} channel={60} />
        </g>
      )}
    </g>
  );
};

/** Foreground Beat-3 Cut/Throw/Poof/Ripple-Snap FX layer */
export const CutDeleteOverlay = ({ s }: { s: FilmState }) => {
  const t = s.t;
  if (t < 5.05 || t > 8.2) return null;

  const bugDetached = s.cut1 > 0.35;
  const bugSplitX = bugDetached ? 5 * progress(t, CUT_SEQ.cut1 + 0.06, CUT_SEQ.cut1 + 0.18) : 0;
  const bugGrabDipY = s.bugGrab * 6 - s.bugThrow * 6;
  const bugThrowX = lerp(CUT_X1 + bugSplitX, 784, s.bugThrow);
  const bugThrowY = lerp(482 + bugGrabDipY, 260, s.bugThrow) - Math.sin(s.bugThrow * Math.PI) * 95;
  const bugRot = (bugDetached ? 2.8 : 0) + s.bugThrow * 68;
  const bugScale = lerp(1.0, 0.56, s.bugThrow * s.bugThrow);
  const showBugBlock = t >= 5.05 && s.bugPoof <= 0.04;

  return (
    <g>
      {s.bugThrow > 0.05 && s.bugPoof <= 0.04 && (
        <g opacity={0.55}>
          {[0.14, 0.28, 0.42].map((lag, idx) => {
            const p = Math.max(0, s.bugThrow - lag * 0.45);
            const tx = lerp(CUT_X1 + 5, 784, p) + W_BUG / 2;
            const ty = lerp(482, 260, p) - Math.sin(p * Math.PI) * 95 + 33;
            return <circle key={idx} cx={tx} cy={ty} r={7 - idx * 2} fill={AGY_CORAL} opacity={0.5 - idx * 0.14} />;
          })}
        </g>
      )}

      {showBugBlock && (
        <g
          transform={`translate(${bugThrowX + W_BUG / 2} ${bugThrowY + 33.5}) rotate(${bugRot}) scale(${bugScale}) translate(${-W_BUG / 2} -33.5)`}
        >
          <Box x={0} y={0} w={W_BUG} h={67} r={5} fill="#d46552" stroke={bugDetached ? '#fff3d2' : INK} sw={bugDetached ? 2.8 : 2.1} />
          <rect x="2" y="2" width={W_BUG - 4} height="63" rx="4" fill="url(#hatch)" />
          {bugDetached && <path d="M0 0 L4 11 L0 22 L4 33 L0 44 L4 55 L0 67" fill="none" stroke={INK} strokeWidth="2.2" />}
          {s.cut2 > 0.35 && (
            <path
              d={`M${W_BUG} 0 L${W_BUG - 4} 11 L${W_BUG} 22 L${W_BUG - 4} 33 L${W_BUG} 44 L${W_BUG - 4} 55 L${W_BUG} 67`}
              fill="none"
              stroke={INK}
              strokeWidth="2.2"
            />
          )}
          <Label x={W_BUG / 2} y={42} size={23} fill="#fffdf5" stroke={INK} strokeWidth={3} paintOrder="stroke" anchor="middle" weight={700}>
            BUG!!
          </Label>
        </g>
      )}

      <CutSparks x={CUT_X1} y={515} p={clamp((t - CUT_SEQ.cut1) / 0.34)} color={AGY_BLUE} />
      <CutSparks x={CUT_X2} y={515} p={clamp((t - CUT_SEQ.cut2) / 0.34)} color={GOLD} />
      <ComicPoof x={846} y={294} p={s.bugPoof} frame={s.frame} />

      {t >= CUT_SEQ.snapSlam - 0.02 && t < CUT_SEQ.snapSlam + 0.62 && (
        <g>
          <CutSparks x={CUT_X1 + 1.5} y={515} p={clamp((t - CUT_SEQ.snapSlam) / 0.44)} color={GOLD} />
          {t < CUT_SEQ.snapSlam + 0.5 && (
            <g transform={`translate(${CUT_X1 + 2} ${452 - progress(t, CUT_SEQ.snapSlam, CUT_SEQ.snapSlam + 0.45) * 16}) scale(${easeOutBack(clamp((t - CUT_SEQ.snapSlam) / 0.16))})`}>
              <Sticker x={0} y={0} text="啪!" fill={GOLD} size={39} rotate={-8} frame={s.frame} channel={55} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/**
 * Signature FX #2: True Anti-Gravity Floating Paper Glyphs ({ }, </>, ✦, 0g)
 * Gently drifts upward across cream margins whenever gravity drops below 0.7g!
 */
export const AntiGravityField = ({ s }: { s: FilmState }) => {
  const antiG = (1 - s.gravity) * (1 - progress(s.t, 23.4, 24.1));
  if (antiG <= 0.03) return null;
  const items = [
    { x: 325, y0: 660, txt: '{ }', col: GEMINI_BLUE, spd: 58 },
    { x: 430, y0: 540, txt: '</>', col: AGY_BLUE, spd: 48 },
    { x: 830, y0: 610, txt: '0g', col: AGY_GREEN, spd: 62 },
    { x: 940, y0: 470, txt: '{ }', col: GOLD, spd: 52 },
    { x: 375, y0: 360, txt: '✦', col: GEMINI_BLUE, spd: 44 },
    { x: 910, y0: 310, txt: '</>', col: AGY_CORAL, spd: 54 },
    { x: 468, y0: 250, txt: '0g', col: AGY_BLUE, spd: 46 },
    { x: 815, y0: 210, txt: '✦', col: GOLD, spd: 50 },
  ];
  return (
    <g opacity={antiG * 0.68} pointerEvents="none">
      {items.map((it, i) => {
        const y = ((it.y0 - (s.settledT - 18.8) * it.spd) % 640 + 640) % 640 + 42;
        const x = it.x + Math.sin(s.settledT * 2.6 + i * 1.9) * 14;
        const rot = Math.sin(s.settledT * 2.1 + i) * 16;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <Label x={0} y={0} size={17} anchor="middle" fill={it.col} stroke="#fffdf5" strokeWidth={2.5} paintOrder="stroke" weight={700}>
              {it.txt}
            </Label>
          </g>
        );
      })}
    </g>
  );
};

/**
 * Signature FX #3: Peripheral Hand-Drawn Manga Concentration Lines (集中线) on heavy 2-frame hitstop impacts!
 */
export const MangaFocusLines = ({ s }: { s: FilmState }) => {
  if (s.impactFlash <= 0.05 || s.t < 5.0 || s.t > 24.5) return null;
  return (
    <g opacity={s.impactFlash * 0.55} pointerEvents="none">
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2 + (i % 2 ? 0.04 : -0.03);
        const rIn = 490 + (i % 3) * 45;
        const rOut = 860;
        const x1 = 640 + Math.cos(a) * rIn;
        const y1 = 360 + Math.sin(a) * rIn * 0.64;
        const x2 = 640 + Math.cos(a) * rOut;
        const y2 = 360 + Math.sin(a) * rOut * 0.64;
        return (
          <path
            key={i}
            d={`M${x1} ${y1} L${x2} ${y2}`}
            stroke={i % 4 === 0 ? GOLD : INK}
            strokeWidth={i % 3 === 0 ? 3.2 : 1.8}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
