import React, { useEffect, useId, useState } from 'react';
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { Art, ArtDefs } from './components/Artwork';
import {
  AGY_BLUE,
  AGY_CORAL,
  AntigravityBot,
  AntigravityLogo,
  Arm,
  Box,
  GEMINI_BLUE,
  GeminiStar,
  GOLD,
  Heart,
  INK,
  Label,
  PAPER,
  SAGE,
  Star,
  Sticker,
} from './components/Drawing';
import {
  AgentTimeline,
  AntiGravityField,
  CutDeleteOverlay,
  DuoActors,
  MangaFocusLines,
  ParamsPanel,
  Sidebar,
  Toolbar,
} from './components/Workspace';
import {
  boilAt,
  cameraAt,
  clamp,
  CUT_SEQ,
  easeOutBack,
  easeOutCubic,
  FilmState,
  impactRing,
  lerp,
  progress,
  seed,
  SKILL_GRABS,
  stateAt,
  TIMING,
  TYPING_FIX,
} from './timeline';

const LiveCanvas = ({
  s,
  x = 522,
  y = 68,
  w = 236,
  h = 300,
  final = false,
}: {
  s: FilmState;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  final?: boolean;
}) => {
  const id = useId().replace(/:/g, '');
  const bugAlert = s.t >= CUT_SEQ.bugAlert && s.t < CUT_SEQ.throwStart + 0.04 && !final;

  // Beat 4 punchy screen effects triggered EXACTLY when each Skill badge SLAMS into the timeline seam!
  const s1Time = s.t - SKILL_GRABS[0].slam; // 9.00s: 架构设计 whip-spin + blueprint flash
  const s2Time = s.t - SKILL_GRABS[1].slam; // 10.00s: 自动测试 diagonal page-peel + green flash
  const s3Time = s.t - SKILL_GRABS[2].slam; // 11.00s: 动效引擎 RGB glitch + zoom punch

  const spinP = clamp(s1Time / 0.48);
  const spinDeg = s1Time > 0 && s1Time < 0.48 ? easeOutBack(spinP) * 360 : 0;
  const pageTurn = s2Time > 0 && s2Time < 0.56 ? progress(s.t, SKILL_GRABS[1].slam, SKILL_GRABS[1].slam + 0.54) : 0;
  const glitch = s3Time > 0 && s3Time < 0.42;

  const skillZoomPunch =
    1 +
    impactRing(s.t, SKILL_GRABS[0].slam, 12, 28) * 0.12 +
    impactRing(s.t, SKILL_GRABS[1].slam, 12, 28) * 0.1 +
    impactRing(s.t, SKILL_GRABS[2].slam, 12, 32) * 0.14;
  const dropZoom = (s.dropActive && !final ? 1 + s.beatPulse * 0.05 : 1) * skillZoomPunch;

  return (
    <g transform={`translate(${x} ${y}) scale(${w / 242} ${h / 314})`}>
      <Box x={0} y={0} w={242} h={314} r={24} fill="#2b2929" sw={2.8} />
      <rect x="5" y="4" width="232" height="305" rx="22" fill="#373437" stroke="#6a6155" strokeWidth="1.1" />
      <path d="M-2 59 v18 M-2 94 v23 M243 77 v36" stroke={INK} strokeWidth="2.7" strokeLinecap="round" />
      <defs>
        <clipPath id={id}>
          <rect x="11" y="11" width="220" height="292" rx="17" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <svg x="11" y="11" width="220" height="292" viewBox="0 0 220 300" preserveAspectRatio="none">
          <g
            style={{
              filter: bugAlert
                ? 'grayscale(0.95) blur(2.6px)'
                : s.kind === 'live'
                ? `saturate(${s.speedBoost}) brightness(${1 + Math.max(0, s.speedBoost - 1.45) * 0.26})`
                : undefined,
            }}
            transform={`translate(110 150) scale(${dropZoom}) rotate(${spinDeg}) translate(-110 -150)`}
          >
            <Art
              kind={s.kind}
              t={s.settledT}
              punch={s.bouncePunch + (s.dropActive ? s.beatPulse * 0.38 : 0)}
              flash={s.thinkGlow + (s.dropActive ? s.beatPulse * 0.52 : 0)}
              zeroG={final ? 0.35 : 1 - s.gravity}
            />
          </g>

          {/* Beat 6 Comedy Accent: AGY pushes "色彩氛围" too far (2.0x) -> brief "过曝!" pop before dialing back to 1.4x! */}
          {!final && s.kind === 'live' && s.speedBoost > 1.72 && (
            <g
              transform={`translate(${162 + Math.sin(s.t * 52) * 2.5} 66) rotate(9) scale(${easeOutBack(clamp((s.speedBoost - 1.72) / 0.2))})`}
            >
              <rect x="-34" y="-14" width="68" height="26" rx="7" fill={AGY_CORAL} stroke={INK} strokeWidth="2" />
              <Label x={0} y={5} size={14.5} anchor="middle" fill="#fffdf5" weight={700}>
                过曝!
              </Label>
            </g>
          )}

          {/* Skill 1 (9.00s): Architectural Blueprint X-Ray Wireframe Grid + Glowing Sync Ring! */}
          {s1Time > 0 && s1Time < 0.48 && (
            <g opacity={1 - s1Time / 0.48}>
              <rect width="220" height="300" fill="#1e3c78" opacity=".42" />
              {Array.from({ length: 6 }, (_, i) => (
                <path key={`v${i}`} d={`M${20 + i * 36} 0 V300`} stroke="#a7c9ff" strokeWidth="1" strokeDasharray="4 4" opacity=".6" />
              ))}
              {Array.from({ length: 8 }, (_, i) => (
                <path key={`h${i}`} d={`M0 ${20 + i * 36} H220`} stroke="#a7c9ff" strokeWidth="1" strokeDasharray="4 4" opacity=".6" />
              ))}
              <circle cx="110" cy="150" r={24 + s1Time * 240} fill="none" stroke="#fffef5" strokeWidth="5.2" />
              <Sticker x={110} y={156} text="ARCH SYNC ✦" fill="#dbeaff" size={20} rotate={-4} frame={s.frame} channel={31} />
            </g>
          )}

          {/* Skill 2 (10.00s): Emerald Verification Laser Sweep + Diagonal Page-Peel + 12/12 PASS ✓! */}
          {pageTurn > 0 && pageTurn < 1 && (
            <g>
              <path
                d={`M220 ${300 * (1 - pageTurn)} L${220 * (1 - pageTurn)} 300 H220 Z`}
                fill="#c7ead4"
                stroke={INK}
                strokeWidth="1.5"
              />
              {/* Bright emerald verification laser beam along the diagonal fold! */}
              <path
                d={`M220 ${300 * (1 - pageTurn)} L${220 * (1 - pageTurn)} 300`}
                stroke="#2bd473"
                strokeWidth="5"
                opacity="0.75"
              />
              <path
                d={`M220 ${300 * (1 - pageTurn)} Q${125 - 80 * pageTurn} ${255 - 145 * pageTurn} ${220 * (1 - pageTurn)} 300 Z`}
                fill="#fffceb"
                stroke="#787166"
                strokeWidth="1.4"
              />
              <Label x={156} y={240} size={14} fill={SAGE} anchor="middle" weight={700} opacity={pageTurn}>
                12/12
              </Label>
              <Label x={156} y={260} size={19} fill={SAGE} anchor="middle" weight={700} opacity={pageTurn}>
                PASS ✓
              </Label>
            </g>
          )}

          {/* Skill 3 (11.00s): Manga Speed Lines + Vivid Chromatic Glitch + 60fps TURBO! */}
          {glitch && (
            <g>
              {Array.from({ length: 10 }, (_, i) => (
                <rect
                  key={i}
                  x={i % 2 ? -8 : 16}
                  y={i * 30}
                  width="220"
                  height={10 + (i % 3) * 5}
                  fill={i % 3 === 0 ? '#5a8cf2' : i % 3 === 1 ? '#5cb8a8' : '#f2cf65'}
                  opacity=".68"
                />
              ))}
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return (
                  <path
                    key={`sp${i}`}
                    d={`M${110 + Math.cos(a) * 72} ${150 + Math.sin(a) * 90} L${110 + Math.cos(a) * 165} ${150 + Math.sin(a) * 195}`}
                    stroke="#fffef5"
                    strokeWidth="2.8"
                    opacity=".85"
                  />
                );
              })}
              <Sticker x={110} y={142} text="60fps" fill="#fffdf5" size={18} rotate={-4} frame={s.frame} channel={34} />
              <Sticker x={110} y={172} text="TURBO!" fill={GOLD} size={28} rotate={-6} frame={s.frame} channel={35} />
            </g>
          )}

          {/* Beat 8 (24.00-25.75s): Signature Antigravity Soaring-A Rocket Launch Sequence! */}
          {!final && s.t >= TIMING.deploy.press && s.t < TIMING.ending.start && (() => {
            const lp = s.exportProgress; // 0..1 across 24.0 -> 25.5s
            const rocketY = lerp(218, -58, lp * lp * (3 - 2 * lp));
            const livePop = easeOutBack(clamp((s.t - TIMING.deploy.done) / 0.24));
            return (
              <g>
                <rect width="220" height="300" fill="#232c4f" opacity={0.78 * (1 - clamp((s.t - TIMING.deploy.done - 0.15) / 0.2))} />
                {/* Exhaust flame & hand-drawn comic smoke puffs */}
                {lp < 0.96 && (
                  <g>
                    {[0, 1, 2, 3, 4].map((ci) => {
                      const cy = rocketY + 42 + ci * 18 + Math.sin(s.t * 24 + ci) * 4;
                      const cr = 10 + ci * 4.5;
                      return (
                        <circle
                          key={ci}
                          cx={110 + Math.sin(ci * 2.3 + s.t * 12) * (6 + ci * 3)}
                          cy={cy}
                          r={cr}
                          fill={ci < 2 ? GOLD : '#fffdf5'}
                          stroke={INK}
                          strokeWidth="1.6"
                          opacity={Math.max(0, 0.92 - ci * 0.16)}
                        />
                      );
                    })}
                    {/* Soaring Antigravity Arch Rocket! */}
                    <g transform={`translate(110 ${rocketY})`}>
                      <path d="M-12 22 L0 48 L12 22 Z" fill={AGY_CORAL} stroke={INK} strokeWidth="1.6" />
                      <path d="M-6 22 L0 38 L6 22 Z" fill={GOLD} />
                      <AntigravityLogo x={-26} y={-24} size={52} strokeWidth={2.0} />
                    </g>
                    <Label x={110} y={272} size={15} anchor="middle" fill={GOLD} weight={700}>
                      DEPLOY {Math.round(lp * 99)}%
                    </Label>
                  </g>
                )}
                {s.t >= TIMING.deploy.done && (
                  <g transform={`translate(110 150) scale(${livePop})`}>
                    <circle r="48" fill="#d8f3df" stroke={SAGE} strokeWidth="4" />
                    <Sticker x={0} y={10} text="LIVE ✓" fill="#fffdf5" size={26} rotate={-5} frame={s.frame} channel={77} />
                  </g>
                )}
              </g>
            );
          })()}

          {/* Beat 3: Bug alert overlay */}
          {bugAlert && (
            <g transform={`translate(${Math.sin(s.t * 48) * 2.5} 0)`}>
              <path
                d="M32 66 v-16 h22 M188 66 v-16 h-22 M32 168 v16 h22 M188 168 v16 h-22"
                fill="none"
                stroke={INK}
                strokeWidth="5"
              />
              <path
                d="M32 66 v-16 h22 M188 66 v-16 h-22 M32 168 v16 h22 M188 168 v16 h-22"
                fill="none"
                stroke="#ffebe6"
                strokeWidth="3"
              />
              <circle cx="110" cy="108" r="18" fill="none" stroke="#f0d9d2" strokeWidth="4" opacity=".65" />
              <path
                d="M110 90 a18 18 0 0 0 -15 27"
                fill="none"
                stroke={AGY_CORAL}
                strokeWidth="4.5"
                transform={`rotate(${s.t * 210} 110 108)`}
              />
              <Sticker x={110} y={154} text="死循环 Bug.." size={20} fill="#ffebe6" frame={s.frame} channel={18} />
            </g>
          )}

          {/* Beat 5: Live caption typing + FAIL! error shake + Ctrl+Z rewind sparks + Emerald fix! */}
          {s.kind === 'motion' && s.t >= TYPING_FIX.start && (() => {
            const failActive = !final && s.t >= 12.92 && s.t < TYPING_FIX.ctrlZSlam;
            const rewindActive = !final && s.t >= TYPING_FIX.ctrlZSlam && s.t < TYPING_FIX.retypeStart;
            const shakeX = failActive ? Math.sin(s.t * 62) * 4 : 0;
            return (
              <g transform={`translate(${shakeX} 0)`}>
                <Sticker
                  x={110}
                  y={final ? 236 : 230}
                  text={final ? '核心测试全通过' : s.captionText}
                  size={final ? 21 : 19.5}
                  fill={s.captionFixed || final ? '#c9f0d2' : failActive ? '#ffcec4' : GOLD}
                  frame={s.frame}
                  channel={19}
                />
                {failActive && (
                  <g transform={`translate(174 198) rotate(12) scale(${easeOutBack(clamp((s.t - 12.92) / 0.14))})`}>
                    <rect x="-28" y="-12" width="56" height="22" rx="5" fill={AGY_CORAL} stroke={INK} strokeWidth="1.6" />
                    <Label x={0} y={4} size={13} anchor="middle" fill="#fffdf5" weight={700}>
                      FAIL!
                    </Label>
                  </g>
                )}
                {rewindActive && (
                  <g opacity={1 - clamp((s.t - TYPING_FIX.ctrlZSlam) / 0.38)}>
                    <path d="M52 224 L168 232" stroke={AGY_CORAL} strokeWidth="3.2" strokeLinecap="round" />
                    <Star x={52} y={224} r={7} fill={GOLD} />
                    <Star x={168} y={232} r={6} fill={AGY_CORAL} />
                  </g>
                )}
              </g>
            );
          })()}

          {/* Beat 9: Final showcase chrome */}
          {final && (
            <>
              <g fill="#fffcec" stroke={INK} strokeWidth="1.2">
                <circle cx="192" cy="49" r="14" fill="#fffdf6" stroke={INK} strokeWidth="1.8" />
                <AntigravityLogo x={182} y={39} size={20} strokeWidth={1.1} />
                <circle cx="196" cy="63" r="4.5" fill={AGY_CORAL} stroke="none" />
                <Heart x={192} y={98} s={0.7} />
                <rect x="181" y="133" width="22" height="14" rx="5" fill="#fffdf3" />
                <path d="M185 146 v5 l6 -5" fill="#fffdf3" />
                <path d="M186 139 h2 m4 0 h2 m4 0 h2" strokeWidth="2" />
                <path d="M181 188 q3 -13 15 -15 v-5 l11 9 -11 9 v-5 q-9 -1 -15 7 Z" />
              </g>
              <Label x={192} y={119} size={10} fill="white" stroke={INK} strokeWidth={2} paintOrder="stroke" anchor="middle">
                {s.t < 28.55 ? '9.8k' : '10.2k'}
              </Label>
              <Label x={192} y={163} size={10} fill="white" stroke={INK} strokeWidth={2} paintOrder="stroke" anchor="middle">
                0 Bug
              </Label>
              <Label x={192} y={202} size={10} fill="white" stroke={INK} strokeWidth={2} paintOrder="stroke" anchor="middle">
                分享
              </Label>
              {s.kind === 'live' && <Sticker x={108} y={114} text="拿捏了!" size={34} rotate={-5} frame={s.frame} channel={88} />}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  x={14 + seed(i + 860) * 150}
                  y={18 + seed(i + 670) * 238}
                  r={3 + seed(i + 860) * 5.5}
                  fill={i % 2 ? GOLD : '#fffdf1'}
                  opacity={0.65 + 0.35 * Math.sin(s.settledT * 5 + i)}
                />
              ))}
              <Label x={11} y={269} size={11.5} fill="white" stroke={INK} strokeWidth={2} paintOrder="stroke" weight={700}>
                @Gemini × Antigravity
              </Label>
              <Label x={11} y={287} size={10} fill="white" stroke={INK} strokeWidth={1.5} paintOrder="stroke">
                #双人协作 #手绘代码 #VibeMotion
              </Label>
            </>
          )}
        </svg>
      </g>
      <rect x="98" y="17" width="46" height="10" rx="5" fill="#242324" />
      {!final && (
        <g>
          <Label x={88} y={336} size={14} fill="#7c7e72" anchor="middle">
            Ⅰ◀
          </Label>
          <circle cx="121" cy="331" r="10" fill="none" stroke="#7c7e72" strokeWidth="1.5" />
          <Label x={121} y={336} size={14} fill="#7c7e72" anchor="middle">
            {s.t > 4.8 ? 'Ⅱ' : '▶'}
          </Label>
          <Label x={154} y={336} size={14} fill="#7c7e72" anchor="middle">
            ▶Ⅰ
          </Label>
        </g>
      )}
    </g>
  );
};

const Ending = ({ s }: { s: FilmState }) => {
  const p = s.ending;
  const noteIn = progress(s.t, 26.35, 26.85);
  const noteBoil = boilAt(s.frame, 70, 0.7);
  return (
    <g>
      <LiveCanvas
        s={s}
        x={lerp(522, 466, p)}
        y={lerp(68, 122, p)}
        w={lerp(236, 326, p)}
        h={lerp(300, 470, p)}
        final={p > 0.5}
      />

      {/* Left handwritten taped notebook sticky note with authentic 8fps cel boil! */}
      <g
        opacity={noteIn}
        transform={`translate(${lerp(-52, 0, noteIn) + noteBoil.dx} ${noteBoil.dy}) rotate(${-1.4 + noteBoil.rot * 0.45} 225 330)`}
      >
        <Box x={44} y={162} w={374} h={332} fill="#fffefa" r={10} sw={2.1} />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M58 ${224 + i * 42} H404`} stroke="#e6e3db" strokeWidth="1" />
        ))}
        <path d="M180 155 H280 L279 178 H178 Z" fill={GOLD} opacity=".76" />
        <path d="M186 159 H274" stroke="#e1bd54" opacity=".6" strokeWidth="2" />

        <Label x={70} y={246} size={32} fill="#666760">
          {'30 秒交付，'.slice(0, Math.floor(progress(s.t, 26.75, 27.65) * 8))}
        </Label>
        <g opacity={progress(s.t, 28.15, 28.55)}>
          <Label x={70} y={348} size={48} fill="#282925" fontStyle="italic" weight={700}>
            Gemini × AGY
          </Label>
          <path
            d="M68 378 Q228 358 394 374"
            fill="none"
            stroke={AGY_CORAL}
            strokeWidth="5.2"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - progress(s.t, 28.45, 28.95)}
          />
        </g>
        <g opacity={progress(s.t, 28.85, 29.25)}>
          <Label x={138} y={450} size={27} fill="#6f7066">
            — 双人协作 收工
          </Label>
          <Star x={372} y={438} r={12} fill={GOLD} />
        </g>
      </g>

      {/* Bottom-right Gemini + Official Antigravity Arch waving goodbye! */}
      <g opacity={p}>
        {s.t > 28.2 && (
          <>
            <Arm x1={912} y1={526} x2={882 + Math.sin(s.settledT * 11) * 6} y2={480} bend={-10} color={GEMINI_BLUE} />
            <Arm x1={1112} y1={536} x2={1162 + Math.sin(s.settledT * 11 + 1.2) * 6} y2={478} bend={10} color={AGY_BLUE} />
          </>
        )}
        <GeminiStar x={902} y={480} s={1.06} t={s.settledT} glasses mood={s.t > 28.6 ? 'wink' : 'happy'} frame={s.frame} />
        <AntigravityBot x={1038} y={480} s={1.12} t={s.settledT} zeroG glasses mood={s.t > 28.6 ? 'wink' : 'happy'} frame={s.frame} />
        {s.t > 28.4 && (
          <>
            <Star x={868} y={462} r={8} fill={GOLD} />
            <Star x={1192} y={464} r={7.5} fill={GEMINI_BLUE} />
          </>
        )}
        <g opacity={progress(s.t, 28.6, 29.0)}>
          <Box x={936} y={622} w={188} h={32} r={16} fill="#e6f3ea" stroke={SAGE} sw={1.7} />
          <Label x={1030} y={644} size={15.5} anchor="middle" fill={SAGE} weight={700}>
            ✓ Build Passed · 0g
          </Label>
        </g>
      </g>

      {/* Confetti */}
      <g opacity={progress(s.t, 26.25, 26.7)}>
        {Array.from({ length: 34 }, (_, i) => {
          const x = 320 + seed(i + 800) * 920;
          const y = (((s.settledT - 26) * (24 + seed(i + 500) * 44) + seed(i + 800) * 560) % 740) - 25;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={3.5 + seed(i) * 4.5}
              height="4.5"
              transform={`rotate(${s.settledT * 48 + i * 21} ${x} ${y})`}
              fill={[GOLD, AGY_BLUE, GEMINI_BLUE, AGY_CORAL][i % 4]}
              stroke={INK}
              strokeWidth=".65"
            />
          );
        })}
      </g>
    </g>
  );
};

/**
 * Beat 1 (0.00 - 1.38s) ZERO-BLANK Frame-0 Dual-Logo Collision Hook + Live Pencil UI Sketch:
 * - Frame 0 immediately showcases Official Gemini Star + Official Google Antigravity Arch colliding center-screen!
 * - At 0.25s (exact half-beat): Golden impact shockwave + comic rays + "Gemini × AGY" pop!
 * - From 0.32s -> 1.15s: The kinetic burst seamlessly draws the full paper workspace radially outward with live pencil!
 */
const OpeningHookAndSketch = ({ s }: { s: FilmState }) => {
  const t = s.t;
  if (t >= 1.48) return null;

  const colT = TIMING.opening.logoCollision; // 0.25s
  const approach = easeOutCubic(clamp(t / colT));
  const burstP = clamp((t - colT) / 0.44);
  // Crisp swift exit by 0.72s BEFORE panels snap in at 0.75s -> ZERO washed-out ghosting!
  const logoFade = 1 - progress(t, 0.50, 0.72);
  const logoExitScale = lerp(1.0, 0.82, progress(t, 0.50, 0.72));
  const frameDraw = progress(t, 0.26, 0.62);
  const panelsDraw = progress(t, 0.42, 0.88);
  const sketchFade = 1 - progress(t, 0.94, 1.24);

  // Dual logo fly-in & rebound positions
  const gemCx = t < colT ? lerp(460, 566, approach) : lerp(566, 512, easeOutCubic(burstP));
  const agyCx = t < colT ? lerp(820, 714, approach) : lerp(714, 768, easeOutCubic(burstP));
  const logoScale = 1 + impactRing(t, colT, 14, 34) * 0.22;

  // Live pencil gliding along top toolbar -> sidebar -> timeline after collision burst!
  let px = 26;
  let py = 14;
  if (t < 0.62) {
    const u = progress(t, 0.26, 0.62);
    px = lerp(26, 1254, u);
    py = 14 + Math.sin(u * Math.PI * 3) * 3;
  } else if (t < 0.88) {
    const u = progress(t, 0.62, 0.88);
    px = lerp(26, 280, u);
    py = lerp(66, 380, u);
  } else {
    const u = progress(t, 0.88, 1.18);
    px = lerp(280, 1180, u);
    py = 392 + Math.sin(u * Math.PI * 2) * 8;
  }

  return (
    <g>
      {/* 1. Live Ink Wireframes & Wooden Pencil ON TOP so strokes stay 100% vivid */}
      {t >= 0.25 && (
        <g opacity={sketchFade}>
          <rect
            x="1"
            y="1"
            width="1278"
            height="718"
            rx="16"
            fill="none"
            stroke={INK}
            strokeWidth="2.6"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - frameDraw}
          />
          <rect
            x="26"
            y="14"
            width="1228"
            height="42"
            rx="10"
            fill="none"
            stroke={INK}
            strokeWidth="2.4"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - frameDraw}
          />
          {[
            [26, 66, 254, 314],
            [1000, 66, 254, 314],
            [26, 392, 1228, 310],
          ].map(([rx, ry, rw, rh], i) => (
            <rect
              key={i}
              x={rx}
              y={ry}
              width={rw}
              height={rh}
              rx="10"
              fill="none"
              stroke={INK}
              strokeWidth="2.6"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - panelsDraw}
            />
          ))}
          <g opacity={panelsDraw * (1 - clamp((t - 0.98) / 0.14)) * 0.65}>
            <rect x="522" y="68" width="236" height="300" rx="22" fill="none" stroke={GEMINI_BLUE} strokeWidth="2.2" strokeDasharray="8 6" />
          </g>
          {t < 1.24 && (
            <g transform={`translate(${px} ${py}) rotate(-32) scale(1.45)`}>
              <path d="M0 0 h30 v9 H0 l-9 -4.5 Z" fill={GOLD} stroke={INK} strokeWidth="1.5" />
              <path d="M-9 4.5 l4 -2 v4 Z" fill={INK} />
              <path d="M24 0 h7 v9 h-7" fill="#e58c9b" stroke={INK} strokeWidth="1.3" />
              <Star x={-14} y={2} r={5.5 + Math.sin(t * 40) * 2} fill="#fffdf2" />
            </g>
          )}
        </g>
      )}

      {/* 2. Frame-0 Dual-Logo Impact Hook (ZERO empty frames, ZERO washed-out ghosting!) */}
      {logoFade > 0.01 && (
        <g opacity={logoFade} transform={`translate(640 330) scale(${logoExitScale}) translate(-640 -330)`}>
          {/* Radial golden burst & 12 comic speed rays at 0.25s collision! */}
          {burstP > 0 && (
            <g opacity={1 - burstP * burstP}>
              <circle cx="640" cy="326" r={30 + burstP * 260} fill="none" stroke={GOLD} strokeWidth={Math.max(1, (1 - burstP) * 7)} />
              <circle cx="640" cy="326" r={18 + burstP * 170} fill="none" stroke={GEMINI_BLUE} strokeWidth={Math.max(1, (1 - burstP) * 4.5)} />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2 + 0.15;
                const r1 = 48 + burstP * 90;
                const r2 = 96 + burstP * 230;
                return (
                  <path
                    key={i}
                    d={`M${640 + Math.cos(a) * r1} ${326 + Math.sin(a) * r1} L${640 + Math.cos(a) * r2} ${326 + Math.sin(a) * r2}`}
                    stroke={i % 2 ? GOLD : AGY_BLUE}
                    strokeWidth={Math.max(1.4, (1 - burstP) * 4.5)}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}

          {/* Subtle center hand-drawn badge behind colliding mascots */}
          <g transform={`translate(640 318) scale(${0.82 + easeOutBack(clamp(t / 0.22)) * 0.22}) translate(-640 -318)`}>
            <circle cx="640" cy="318" r="118" fill="#fffdf5" stroke={INK} strokeWidth="2.6" strokeDasharray="10 7" opacity="0.92" />
          </g>

          {/* Left: Official Gemini 4-Point Star Mascot */}
          <GeminiStar
            x={gemCx - 46}
            y={266}
            s={1.18 * logoScale}
            t={t}
            mood={t >= colT ? 'happy' : 'wink'}
            rotate={t < colT ? -14 * (1 - approach) : -6}
            frame={s.frame}
          />

          {/* Right: Official Google Antigravity Soaring-A Mascot */}
          <AntigravityBot
            x={agyCx - 48}
            y={266}
            s={1.22 * logoScale}
            t={t}
            mood={t >= colT ? 'happy' : 'wink'}
            zeroG
            rotate={t < colT ? 14 * (1 - approach) : 6}
            frame={s.frame}
          />

          {/* Center × Spark & Handwritten Brand Stamp */}
          <Star x={640} y={310} r={t >= colT ? 22 * (1 - burstP * 0.35) : 11} fill={GOLD} rotate={t * 90} />
          <g transform={`translate(640 456) scale(${easeOutBack(clamp((t - 0.14) / 0.22))})`}>
            <Sticker x={0} y={0} text="Gemini × AGY" fill="#fffdf5" size={42} rotate={-2} frame={s.frame} channel={3} />
          </g>
          {t >= colT && (
            <g opacity={clamp((t - colT) / 0.14)}>
              <Label x={640} y={502} size={18.5} anchor="middle" fill="#6b695f" weight={700}>
                30 秒双人手绘代码秀
              </Label>
            </g>
          )}
        </g>
      )}
    </g>
  );
};

/**
 * Beat 8 -> Beat 9 Rocket Stardust Trail (25.12s - 26.85s):
 * Golden & blue hand-drawn stars, comet arcs, and sparkle dust erupting upward
 * from the top of the phone as the Antigravity rocket clears orbit ("LIVE ✓")
 * and arcing gracefully outward into Beat 9's falling confetti!
 */
const RocketStardust = ({
  s,
  camera,
}: {
  s: FilmState;
  camera: { x: number; y: number; zoom: number };
}) => {
  const t = s.t;
  if (t < 25.10 || t > 26.88) return null;

  const camTopX = camera.x + 640 * camera.zoom;
  const camTopY = camera.y + 68 * camera.zoom;
  const endTopX = lerp(640, 629, s.ending);
  const endTopY = lerp(68, 122, s.ending);
  const handoff = progress(t, 25.58, 25.88);
  const ox = lerp(camTopX, endTopX, handoff);
  const oy = lerp(camTopY, endTopY, handoff);

  const masterFade = 1 - progress(t, 26.38, 26.86);
  const chimeRing = clamp((t - TIMING.deploy.done) / 0.44);

  // 3 hand-drawn golden/blue comet arcs fanning out as the rocket breaks orbit (25.12 -> 25.92s)
  const ribbonP = clamp((t - 25.12) / 0.78);
  const ribbonFade = (1 - progress(t, 25.52, 25.94)) * 0.85;
  const ribbons: ReadonlyArray<{ dx: number; apexY: number; endY: number; color: string }> = [
    { dx: -175, apexY: -64, endY: 26, color: GOLD },
    { dx: 185, apexY: -68, endY: 22, color: GEMINI_BLUE },
    { dx: 18, apexY: -78, endY: -34, color: AGY_BLUE },
  ];

  const palette = [GOLD, GEMINI_BLUE, '#fffdf5', AGY_BLUE, GOLD, AGY_CORAL];

  return (
    <g opacity={masterFade} pointerEvents="none">
      {/* Subtle comet wake ribbons arching out from phone top bezel */}
      {ribbonFade > 0.01 &&
        ribbons.map((rb, idx) => {
          const d = `M${ox} ${oy + 4} Q${ox + rb.dx * 0.48} ${oy + rb.apexY} ${ox + rb.dx} ${oy + rb.endY}`;
          const head = easeOutCubic(clamp(ribbonP * 1.15 - idx * 0.06));
          const tail = clamp((ribbonP - 0.34 - idx * 0.05) / 0.58);
          return (
            <path
              key={`rb${idx}`}
              d={d}
              fill="none"
              stroke={rb.color}
              strokeWidth={idx === 2 ? 3.2 : 2.6}
              strokeLinecap="round"
              strokeDasharray="1 1"
              pathLength={1}
              strokeDashoffset={1 - head}
              opacity={ribbonFade * (1 - tail * 0.85)}
            />
          );
        })}

      {/* Celebratory golden ring synchronized with exact 25.50s "LIVE ✓" gleam chime */}
      {chimeRing > 0 && chimeRing < 1 && (
        <g opacity={(1 - chimeRing) * 0.85}>
          <circle
            cx={ox}
            cy={oy + 6}
            r={18 + easeOutCubic(chimeRing) * 140}
            fill="none"
            stroke={GOLD}
            strokeWidth={Math.max(1.2, (1 - chimeRing) * 4.2)}
          />
          <circle
            cx={ox}
            cy={oy + 6}
            r={10 + easeOutCubic(chimeRing) * 92}
            fill="none"
            stroke={GEMINI_BLUE}
            strokeWidth={Math.max(1.0, (1 - chimeRing) * 2.6)}
            strokeDasharray="7 6"
          />
        </g>
      )}

      {/* 16 golden & blue hand-drawn stars + micro-sparkles arcing into Beat 9 confetti */}
      {Array.from({ length: 16 }, (_, i) => {
        const emitT = 25.12 + (i % 8) * 0.048 + Math.floor(i / 8) * 0.16;
        const age = t - emitT;
        if (age <= 0) return null;
        const life = 1.48 + seed(i + 910) * 0.25;
        if (age > life) return null;

        const norm = age / life;
        // Symmetrical fan left & right so stars spread evenly across both sides of the hero phone
        const side = i % 2 === 0 ? -1 : 1;
        const spread = 0.28 + seed(i + 920) * 0.92;
        const vx = side * (95 + spread * 225);
        const vy = -(105 + seed(i + 930) * 85);
        const grav = 255 + seed(i + 940) * 95;

        const px = ox + vx * age;
        const py = oy + 4 + vy * age + 0.5 * grav * age * age;

        const popIn = easeOutBack(clamp(age / 0.14));
        const fadeOut = 1 - progress(norm, 0.62, 1.0);
        const twinkle = 0.72 + 0.28 * Math.sin(t * 15 + i * 2.1);
        const col = palette[i % palette.length];
        const isStar = i % 3 !== 2;
        const radius = (isStar ? 6.5 + seed(i + 950) * 6.5 : 3.2 + seed(i + 950) * 2.8) * Math.max(0.01, popIn);

        return isStar ? (
          <Star
            key={`st${i}`}
            x={px}
            y={py}
            r={radius}
            fill={col}
            rotate={age * (side * 125) + i * 28}
            opacity={fadeOut * twinkle}
          />
        ) : (
          <circle
            key={`sp${i}`}
            cx={px}
            cy={py}
            r={radius}
            fill={col}
            stroke={INK}
            strokeWidth="1.2"
            opacity={fadeOut * twinkle}
          />
        );
      })}
    </g>
  );
};

export type FilmProps = { audioSrc?: string };

export const Film = ({ audioSrc }: FilmProps) => {
  const frame = useCurrentFrame();
  const s = stateAt(frame);
  const camera = cameraAt(frame);
  const [fontHandle] = useState(() => delayRender('等待本地手写字体'));

  useEffect(() => {
    document.fonts
      .load('20px Wenkai')
      .then(() => continueRender(fontHandle))
      .catch(cancelRender);
  }, [fontHandle]);

  // Beat 1 staggered elastic reveals synced to src/timing.json (crisp 0.18s pop, zero ghosting!)
  const panelsIn = clamp((s.t - TIMING.opening.panelsIn) / 0.18);
  const phonePop = easeOutBack(clamp((s.t - TIMING.opening.phonePop) / 0.42));
  const phoneBurst = clamp((s.t - (TIMING.opening.phonePop + 0.04)) / 0.38);

  // Tasteful Paper Cinematography Mood Lighting across the 9 Beats!
  const bugMood = s.t >= CUT_SEQ.bugAlert && s.t < CUT_SEQ.snapSlam ? 0.12 : 0;
  const dropMood = s.dropActive ? 0.11 + s.beatPulse * 0.05 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Audio src={audioSrc ?? staticFile('soundtrack.m4a')} />
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1280 720"
        xmlns="http://www.w3.org/2000/svg"
        style={{ fontFamily: 'Wenkai, STKaiTi, KaiTi, cursive', display: 'block' }}
      >
        <ArtDefs />
        <defs>
          <radialGradient id="paper-vignette" cx="50%" cy="48%" r="68%">
            <stop offset="62%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#5a4b32" stopOpacity="0.14" />
          </radialGradient>
          <radialGradient id="bug-vignette" cx="50%" cy="50%" r="64%">
            <stop offset="52%" stopColor="#e06858" stopOpacity="0" />
            <stop offset="100%" stopColor="#d44d42" stopOpacity="1" />
          </radialGradient>
          <radialGradient id="drop-glow" cx="50%" cy="46%" r="65%">
            <stop offset="40%" stopColor="#f2cf65" stopOpacity="0" />
            <stop offset="100%" stopColor="#5a82e8" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill={PAPER} />
        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.zoom})`}>
          <g opacity={1 - s.ending * 0.74}>
            {/* Solid window frame & toolbar after collision burst starts sketching */}
            {s.t >= 0.44 && (
              <g opacity={progress(s.t, 0.44, 0.62)}>
                <Box x={1} y={1} w={1278} h={718} fill={PAPER} r={16} sw={2.3} />
                <Toolbar s={s} />
              </g>
            )}

            {/* Three panels slide/pop cleanly into place right after sketch traces them */}
            {panelsIn > 0 && (
              <g opacity={panelsIn}>
                <g transform={`translate(${lerp(-20, 0, easeOutBack(panelsIn))} 0)`}>
                  <Sidebar s={s} />
                </g>
                <g transform={`translate(${lerp(20, 0, easeOutBack(panelsIn))} 0)`}>
                  <ParamsPanel s={s} />
                </g>
                <g transform={`translate(0 ${lerp(24, 0, easeOutBack(panelsIn))})`}>
                  <AgentTimeline s={s} />
                </g>
              </g>
            )}

            {/* Center LiveCanvas pops open elastically at 1.00s with 6 celebratory stars! */}
            {s.ending === 0 && s.t >= TIMING.opening.phonePop && (
              <g>
                <g transform={`translate(640 218) scale(${Math.max(0.01, phonePop)}) translate(-640 -218)`}>
                  <LiveCanvas s={s} />
                </g>
                {phoneBurst > 0 && phoneBurst < 1 && (
                  <g opacity={1 - phoneBurst}>
                    {[0, 1, 2, 3, 4, 5].map((i) => {
                      const a = (i / 6) * Math.PI * 2 + 0.3;
                      const rx = 135 + phoneBurst * 55;
                      const ry = 165 + phoneBurst * 45;
                      return (
                        <Star
                          key={i}
                          x={640 + Math.cos(a) * rx}
                          y={218 + Math.sin(a) * ry}
                          r={9 * (1 - phoneBurst * 0.5)}
                          fill={i % 2 ? GOLD : GEMINI_BLUE}
                        />
                      );
                    })}
                  </g>
                )}
              </g>
            )}

            <CutDeleteOverlay s={s} />
            <AntiGravityField s={s} />
            <DuoActors s={s} />

            {/* Frame-0 Dual-Logo Impact Hook + Live Pencil Wireframes ON TOP during Beat 1! */}
            <OpeningHookAndSketch s={s} />
          </g>
        </g>

        {s.ending > 0 && <Ending s={s} />}

        {/* Beat 8 -> Beat 9 Golden/Blue Rocket Stardust Trail blending into Beat 9 Confetti */}
        <RocketStardust s={s} camera={camera} />

        {/* Signature FX #3: Peripheral Manga Concentration Lines (集中线) + 2-frame Hitstop warm impact flash! */}
        <MangaFocusLines s={s} />
        {s.impactFlash > 0 && (
          <rect width="1280" height="720" fill="#fffdf0" opacity={s.impactFlash * 0.16} pointerEvents="none" />
        )}

        {/* Subtle Paper Cinematography Mood Vignette + Warm Grain */}
        <rect width="1280" height="720" fill="url(#paper-vignette)" pointerEvents="none" />
        {bugMood > 0 && <rect width="1280" height="720" fill="url(#bug-vignette)" opacity={bugMood} pointerEvents="none" />}
        {dropMood > 0 && <rect width="1280" height="720" fill="url(#drop-glow)" opacity={dropMood} pointerEvents="none" />}
        <rect width="1280" height="720" fill="url(#paper-grain)" pointerEvents="none" opacity=".52" />
      </svg>
    </AbsoluteFill>
  );
};
