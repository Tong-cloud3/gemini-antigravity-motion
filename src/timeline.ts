import timing from './timing.json';

export const TIMING = timing;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const LOGICAL_W = 1280;
export const LOGICAL_H = 720;
export const FPS = timing.fps;
export const FRAMES = timing.frames;
export const DURATION = FRAMES / FPS;
export const BPM = timing.bpm; // Exact 2 beats/sec = 15 frames/beat

export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOutQuart = (x: number) => {
  const t = clamp(x);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
};
export const easeOutBack = (x: number) => {
  const t = clamp(x);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
export const progress = (t: number, a: number, b: number) => ease((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const seed = (i: number) => {
  const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** 8fps deterministic hand-drawn line boil (updates every 3 frames @ 30fps, stops after settle). */
export const boilAt = (frame: number, channel = 0, amp = 0.85) => {
  const f = Math.min(frame, Math.floor(timing.ending.settle * FPS));
  const step = Math.floor(f / 3);
  const dx = (seed(step * 17.3 + channel * 53.1) - 0.5) * 2 * amp;
  const dy = (seed(step * 29.7 + channel * 89.3) - 0.5) * 2 * amp;
  const rot = (seed(step * 41.1 + channel * 37.7) - 0.5) * 1.15 * amp;
  return { dx, dy, rot };
};

/** Damped spring impulse (returns ~0 before t0, bouncy wave after t0). */
export const impactRing = (t: number, t0: number, decay = 13, freq = 34) => {
  const dt = t - t0;
  if (dt <= 0 || dt > 0.65) return 0;
  return Math.exp(-dt * decay) * Math.sin(dt * freq);
};

/**
 * 5-phase Disney LEAPING Whip-Grab evaluator (exact beat-locked slam at tSlam!):
 * 0. Anticipation crouch -> 1. Leap close to sidebar perch & nimble reach -> 2. Tactile grab pop (hand closes)
 * -> 3. Explosive curved whip leap with velocity arm-lag & 3 smear ghosts -> 4. 2-frame hitstop slam & squash
 * -> 5. Silky spring hand release & hop back home!
 */
export const evalLeapingGrab = (
  t: number,
  tStart: number,
  tSlam: number,
  tEnd: number,
  home: [number, number],
  pickup: [number, number],
  drop: [number, number],
  shoulderOffset: [number, number],
  arcHeight = 68
) => {
  if (t < tStart || t > tEnd) return null;

  // Dynamic perch right beside sidebar card so the actor NEVER stretches a 450px stick-arm!
  const perch: [number, number] = [pickup[0] + 106, pickup[1] + 56];
  // Slam landing zone close to the drop point so follow-through feels heavy & grounded!
  const slamPose: [number, number] = [
    clamp(drop[0] - 88, 120, 680),
    home[1] + 4,
  ];

  let actorPos: [number, number] = [...home];
  let hand: [number, number] | null = null;
  let grip = false;
  let carrying = false;
  let cardPos: [number, number] = pickup;
  let cardScale = 1;
  let cardRot = 0;
  let grabPop = 0;
  let bodyRot = 0;
  let bodySx = 1;
  let bodySy = 1;
  let armBendX = 0;
  let armBendY = -18;
  let hitstop = false;
  const ghosts: Array<{ x: number; y: number; rot: number; op: number }> = [];

  const arcPoint = (wp: number): [number, number] => {
    const k = easeInOutQuart(wp);
    return [lerp(pickup[0], drop[0], k), lerp(pickup[1], drop[1], k) - Math.sin(k * Math.PI) * arcHeight];
  };

  if (t < tSlam) {
    const u = (t - tStart) / Math.max(0.001, tSlam - tStart);
    if (u < 0.14) {
      // Phase 0: Anticipation crouch before leaping!
      const c = Math.sin((u / 0.14) * Math.PI * 0.5);
      actorPos = [home[0] - 4 * c, home[1] + 10 * c];
      bodySx = 1 + 0.14 * c;
      bodySy = 1 - 0.14 * c;
      bodyRot = -6 * c;
    } else if (u < 0.44) {
      // Phase 1: Agile leap up to perch beside sidebar + nimble arm reach
      const lp = (u - 0.14) / 0.3;
      const e = easeOutCubic(lp);
      const jumpArc = Math.sin(lp * Math.PI) * 34;
      actorPos = [lerp(home[0], perch[0], e), lerp(home[1], perch[1], e) - jumpArc];
      const sh: [number, number] = [actorPos[0] + shoulderOffset[0], actorPos[1] + shoulderOffset[1]];
      const re = easeOutCubic(clamp((lp - 0.12) / 0.88));
      hand = [lerp(sh[0], pickup[0], re), lerp(sh[1], pickup[1], re) - Math.sin(re * Math.PI) * 18];
      bodyRot = lerp(-12, -16, e);
      bodySx = 1 - 0.08 * Math.sin(lp * Math.PI);
      bodySy = 1 + 0.1 * Math.sin(lp * Math.PI);
      armBendX = -22 * Math.sin(re * Math.PI);
      armBendY = -28 * Math.sin(re * Math.PI);
    } else if (u < 0.58) {
      // Phase 2: Tactile grab pop (fingers clamp shut!)
      const gp = (u - 0.44) / 0.14;
      actorPos = [perch[0] + 6 * gp, perch[1] - Math.sin(gp * Math.PI) * 8];
      hand = [pickup[0], pickup[1] - Math.sin(gp * Math.PI) * 10];
      grip = true;
      carrying = true;
      cardPos = hand;
      cardScale = 1 + 0.3 * Math.sin(gp * Math.PI);
      cardRot = -14 * gp;
      grabPop = gp;
      bodyRot = -15;
      bodySx = 1.08;
      bodySy = 0.92;
      armBendX = -16;
      armBendY = -22;
    } else {
      // Phase 3: Blistering curved whip leap back toward drop seam with 3 smear ghosts!
      const wp = (u - 0.58) / 0.42;
      const we = easeInOutQuart(wp);
      actorPos = [
        lerp(perch[0], slamPose[0], we),
        lerp(perch[1], slamPose[1], we) - Math.sin(wp * Math.PI) * 44,
      ];
      hand = arcPoint(wp);
      grip = true;
      carrying = true;
      cardPos = hand;
      cardScale = 1.08 + 0.16 * Math.sin(wp * Math.PI);
      cardRot = lerp(-14, 18, we);
      bodyRot = lerp(-15, 19, we);
      const vel = Math.sin(wp * Math.PI);
      bodySx = 1 + 0.14 * vel;
      bodySy = 1 - 0.1 * vel;
      // Velocity-driven trailing whip bend!
      armBendX = lerp(-26, 36, wp) * (0.4 + vel * 0.9);
      armBendY = -44 * vel - 12;
      for (let gi = 1; gi <= 3; gi++) {
        const gwp = wp - gi * 0.075;
        if (gwp > 0.02) {
          const gpos = arcPoint(gwp);
          ghosts.push({
            x: gpos[0],
            y: gpos[1],
            rot: lerp(-14, 18, easeInOutQuart(gwp)),
            op: 0.4 - gi * 0.1,
          });
        }
      }
    }
  } else {
    const dt = t - tSlam;
    const v = dt / Math.max(0.001, tEnd - tSlam);
    hitstop = dt < 0.068; // 2-frame impact freeze!
    if (v < 0.34) {
      // Phase 4: Heavy slam squash & 2-frame hitstop hold!
      const sq = 1 - v / 0.34;
      actorPos = [slamPose[0] + 6 * sq, slamPose[1] + 9 * sq];
      hand = drop;
      grip = hitstop;
      bodyRot = 16 * sq;
      bodySx = 1 + 0.18 * sq;
      bodySy = 1 - 0.16 * sq;
      armBendX = 24 * sq;
      armBendY = 14 * sq; // follow-through downward bow on impact!
    } else {
      // Phase 5: Silky spring arm retract + graceful hop back home!
      const rp = ease((v - 0.34) / 0.66);
      actorPos = [
        lerp(slamPose[0], home[0], rp),
        lerp(slamPose[1], home[1], rp) - Math.sin(rp * Math.PI) * 18,
      ];
      const sh: [number, number] = [actorPos[0] + shoulderOffset[0], actorPos[1] + shoulderOffset[1]];
      if (rp < 0.72) {
        const armP = ease(rp / 0.72);
        hand = [lerp(drop[0], sh[0], armP), lerp(drop[1], sh[1], armP) - Math.sin(armP * Math.PI) * 20];
        armBendX = 12 * (1 - armP);
        armBendY = -16;
      }
      bodyRot = lerp(6, 0, rp);
    }
  }

  return {
    actorPos,
    hand,
    grip,
    carrying,
    cardPos,
    cardScale,
    cardRot,
    grabPop,
    bodyRot,
    bodySx,
    bodySy,
    armBendX,
    armBendY,
    hitstop,
    ghosts,
  };
};

export type ModuleKind = 'plan' | 'code' | 'motion' | 'live';

export const MODULE_GRABS = timing.moduleGrabs;
export const SKILL_GRABS = timing.skillGrabs;
export const CUT_SEQ = timing.cutSequence;
export const TYPING_FIX = timing.typingFix;
export const SLIDERS = timing.sliders;

export const SECTIONS = [
  { start: 0.0, end: 2.0, label: '双标爆闪拉出工作台与击掌开工' },
  { start: 2.0, end: 5.0, label: '120 BPM 四连拍跃起甩入模块' },
  { start: 5.0, end: 8.2, label: '双刀停拍剪切 Bug 抛飞粉碎合拢' },
  { start: 8.2, end: 11.8, label: '跃起甩入三大技能特效与顿帧爆点' },
  { start: 11.8, end: 15.5, label: '手滑写错测试 + 猛拍 Ctrl+Z 秒修' },
  { start: 15.5, end: 20.0, label: '近身调优面板与 0.0g 失重浮空' },
  { start: 20.0, end: 23.5, label: '镜头泵动 + 120 BPM 反重力狂欢' },
  { start: 23.5, end: 26.0, label: '近身一键部署构建上线' },
  { start: 26.0, end: 30.0, label: '成品大屏展示与手写收工' },
] as const;

// Clamped camera keyframes: [timeSec, zoom, translateX, translateY]
const SHOTS: ReadonlyArray<[number, number, number, number]> = [
  [0.0, 1.0, 0, 0],
  [1.85, 1.0, 0, 0],
  [2.25, 1.12, -16, -64],
  [4.95, 1.12, -16, -64],
  [5.35, 1.32, -88, -172],
  [7.85, 1.32, -88, -172],
  [8.25, 1.22, -12, -78],
  [11.45, 1.22, -12, -78],
  [11.95, 1.26, -136, -84],
  [15.25, 1.26, -136, -84],
  [15.75, 1.28, -340, -14],
  [19.55, 1.28, -340, -14],
  [20.0, 1.07, -44, -46],
  [23.25, 1.07, -44, -46],
  [23.65, 1.18, -225, 0],
  [25.25, 1.18, -225, 0],
  [25.75, 1.0, 0, 0],
  [30.0, 1.0, 0, 0],
];

// Heavy physical slams that trigger a crisp 2-frame hitstop + paper-flash accent!
const HEAVY_IMPACTS = [
  timing.opening.logoCollision,
  timing.cutSequence.cut1,
  timing.cutSequence.cut2,
  timing.cutSequence.snapSlam,
  timing.skillGrabs[0].slam,
  timing.skillGrabs[1].slam,
  timing.skillGrabs[2].slam,
  timing.typingFix.ctrlZSlam,
  timing.typingFix.stampSlam,
  timing.deploy.press,
];

/** Pure-function single-clock visual state (100% frame-deterministic). */
export const stateAt = (frame: number) => {
  const f = clamp(frame, 0, FRAMES - 1);
  const t = f / FPS;
  const ending = progress(t, timing.ending.start, timing.ending.full);
  const settledT = t > timing.ending.settle ? timing.ending.settle : t;

  // Live-reactive preview: during Beat 2 each slammed module immediately previews on the phone screen!
  let kind: ModuleKind = 'plan';
  if (t < MODULE_GRABS[1].slam) {
    kind = 'plan';
  } else if (t < MODULE_GRABS[2].slam) {
    kind = 'code';
  } else if (t < MODULE_GRABS[3].slam) {
    kind = 'motion';
  } else if (t < 4.72) {
    kind = 'live';
  } else if (t < 11.6) {
    kind = 'code';
  } else if (t < 15.4) {
    kind = 'motion';
  } else {
    kind = 'live';
  }
  if (t >= 26.35) {
    kind = t < 27.1 ? 'plan' : t < 27.85 ? 'code' : t < 28.55 ? 'motion' : 'live';
  }

  // Beat 3 Cut -> Detach -> Throw -> Poof -> Ripple-Snap (exact 120 BPM timing!)
  const cut1 = progress(t, CUT_SEQ.cut1, CUT_SEQ.cut1 + 0.18);
  const cut2 = progress(t, CUT_SEQ.cut2, CUT_SEQ.cut2 + 0.18);
  const bugGrab = progress(t, CUT_SEQ.grab, CUT_SEQ.grab + 0.09);
  const bugThrow = clamp((t - CUT_SEQ.throwStart) / (CUT_SEQ.poof - CUT_SEQ.throwStart));
  const bugPoof = clamp((t - CUT_SEQ.poof) / 0.42);
  const snapRaw = clamp((t - CUT_SEQ.snapStart) / (CUT_SEQ.snapSlam - CUT_SEQ.snapStart));
  const rippleSnap = snapRaw * snapRaw * snapRaw;
  const snapBounce = impactRing(t, CUT_SEQ.snapSlam, 12.5, 36);

  // Beat 5 typing mistake + Ctrl+Z slam + stamp
  let captionText = '';
  if (t >= TYPING_FIX.start) {
    if (t < TYPING_FIX.ctrlZSlam) {
      const len = Math.floor(clamp((t - TYPING_FIX.start) / 1.25) * 7);
      captionText = '核心测试全挂了'.slice(0, len);
    } else if (t < TYPING_FIX.retypeStart) {
      captionText = '核心测试全';
    } else {
      const add = Math.floor(clamp((t - TYPING_FIX.retypeStart) / 0.36) * 2);
      captionText = '核心测试全' + '通过'.slice(0, add);
    }
  }
  const captionFixed = t >= TYPING_FIX.stampSlam;

  // Continuous, teleport-free playhead trajectory (in logical timeline X pixels: 96 = 0:00, 68px = 1.0s!)
  // X0=96..264 | X1=267..389 | CUT_X1=389..CUT_X2=513 (BUG) | after snap: W2=392..560, W3=563..761
  const X0 = 96;
  const X1 = 267;
  const CUT_X1 = 389;
  const CUT_X2 = 513;
  const SEAM_3 = 563;
  const CLIP_END = 761;
  let playheadX = X0;
  if (t < MODULE_GRABS[0].slam) {
    playheadX = X0;
  } else if (t < MODULE_GRABS[1].slam) {
    // Smoothly follows each newly landed clip's right edge during Beat 2!
    playheadX = lerp(X0, 264, easeOutCubic(clamp((t - MODULE_GRABS[0].slam) / 0.32)));
  } else if (t < MODULE_GRABS[2].slam) {
    playheadX = lerp(264, CUT_X2, easeOutCubic(clamp((t - MODULE_GRABS[1].slam) / 0.32)));
  } else if (t < MODULE_GRABS[3].slam) {
    playheadX = lerp(CUT_X2, 684, easeOutCubic(clamp((t - MODULE_GRABS[2].slam) / 0.32)));
  } else if (t < 4.7) {
    playheadX = lerp(684, 885, easeOutCubic(clamp((t - MODULE_GRABS[3].slam) / 0.34)));
  } else if (t < CUT_SEQ.bugAlert) {
    // Smoothly glides back to inspect the suspicious BUG segment!
    playheadX = lerp(885, 452, progress(t, 4.7, CUT_SEQ.bugAlert));
  } else if (t < CUT_SEQ.cut1) {
    // Locks cleanly onto exact CUT_X1 (389) right before Cut #1 snips!
    playheadX = lerp(452, CUT_X1, progress(t, CUT_SEQ.bugAlert + 0.35, CUT_SEQ.cut1));
  } else if (t < CUT_SEQ.cut2) {
    // Zips cleanly from CUT_X1 to exact CUT_X2 (513) right for Cut #2 slash!
    playheadX = lerp(CUT_X1, CUT_X2, progress(t, CUT_SEQ.cut1 + 0.08, CUT_SEQ.cut2));
  } else if (t < CUT_SEQ.snapStart) {
    // Holds on CUT_X2 while BUG block lifts & flies away
    playheadX = CUT_X2;
  } else if (t < CUT_SEQ.snapSlam) {
    // Rides the magnetic ripple-delete wave seamlessly back to CUT_X1!
    playheadX = lerp(CUT_X2, CUT_X1 + 1.5, rippleSnap);
  } else if (t < 8.45) {
    // Smoothly glides from CUT_X1 to Seam 1 (X1 = 267) ahead of Skill 1
    playheadX = lerp(CUT_X1 + 1.5, X1, progress(t, CUT_SEQ.snapSlam + 0.2, 8.45));
  } else if (t < SKILL_GRABS[0].slam) {
    playheadX = X1;
  } else if (t < SKILL_GRABS[1].slam) {
    // Sweeps right across 核心代码.ts to exact Seam 2 (392) for Skill 2!
    playheadX = lerp(X1, CUT_X1 + 3, progress(t, SKILL_GRABS[0].slam + 0.14, SKILL_GRABS[1].slam - 0.04));
  } else if (t < SKILL_GRABS[2].slam) {
    // Sweeps right across UI动效.tsx to exact Seam 3 (563) for Skill 3!
    playheadX = lerp(CUT_X1 + 3, SEAM_3, progress(t, SKILL_GRABS[1].slam + 0.14, SKILL_GRABS[2].slam - 0.04));
  } else if (t < TYPING_FIX.start) {
    // Glides smoothly to start of UI动效.tsx caption bar (398)
    playheadX = lerp(SEAM_3, 398, progress(t, SKILL_GRABS[2].slam + 0.25, TYPING_FIX.start));
  } else if (t < TYPING_FIX.ctrlZSlam) {
    // Tracks live typing across the caption bar (398 -> 546)
    playheadX = lerp(398, 546, clamp((t - TYPING_FIX.start) / (TYPING_FIX.ctrlZSlam - TYPING_FIX.start)));
  } else if (t < TYPING_FIX.retypeStart) {
    // Physical UNDO rewind snap when Ctrl+Z slams! (546 -> 486)
    playheadX = lerp(546, 486, easeOutBack(clamp((t - TYPING_FIX.ctrlZSlam) / 0.24)));
  } else if (t < TYPING_FIX.stampSlam) {
    // Resumes forward as "通过" is typed (486 -> 560)
    playheadX = lerp(486, 560, progress(t, TYPING_FIX.retypeStart, TYPING_FIX.stampSlam));
  } else if (t < TIMING.drop.start) {
    // Smoothly scrubs through 成品演示.mp4 (560 -> 756) during Beat 6 slider tuning!
    playheadX = lerp(560, 756, progress(t, 15.5, 19.65));
  } else if (t < TIMING.drop.end) {
    // Beat 7 (20.0-23.5s): Full end-to-end 120 BPM playback sweep across all 4 finished clips!
    playheadX = lerp(X0, CLIP_END, clamp((t - TIMING.drop.start) / (TIMING.drop.end - TIMING.drop.start)));
  } else if (t < TIMING.deploy.press) {
    // Quick clean rewind to 0:00 ready for Deploy render scan!
    playheadX = lerp(CLIP_END, X0, progress(t, TIMING.drop.end, TIMING.deploy.press - 0.04));
  } else if (t < TIMING.deploy.done) {
    // Beat 8 (24.0-25.5s): Glowing build-laser scan synced 1:1 with exportProgress (0% -> 100%)!
    playheadX = lerp(X0, CLIP_END, progress(t, TIMING.deploy.press, TIMING.deploy.done));
  } else {
    playheadX = CLIP_END;
  }
  const editingPosition = (playheadX - X0) / 68;

  const next = SHOTS.findIndex((k) => k[0] > t);
  const a = SHOTS[Math.max(0, next - 1)];
  const b = SHOTS[next < 0 ? SHOTS.length - 1 : next];
  const mix = progress(t, a[0], b[0]);
  const zoom = lerp(a[1], b[1], mix);
  const focusX = lerp(a[2], b[2], mix);
  const focusY = lerp(a[3], b[3], mix);

  // Beat 6 sliders
  const thinkGlow = 0.85 * progress(t, SLIDERS.thinkStart, SLIDERS.thinkEnd);
  const speedBoost =
    t < SLIDERS.speedPeak + 0.12
      ? 1 + 1.05 * progress(t, SLIDERS.speedStart, SLIDERS.speedPeak)
      : lerp(2.05, 1.35, progress(t, SLIDERS.speedPeak + 0.12, SLIDERS.speedSettle));
  const bouncePunch = 0.78 * progress(t, SLIDERS.bounceStart, SLIDERS.bounceEnd);
  const gravity = 1.0 - progress(t, SLIDERS.gravityStart, SLIDERS.gravityEnd);

  const beatPhase = (settledT * BPM) / 60;
  const beatPulse = Math.pow(Math.max(0, 1 - (beatPhase % 1) * 2.6), 2);
  const dropActive = t >= timing.drop.start && t < timing.drop.end + 0.15;

  // 2-frame hitstop detector + bright impact flash alpha
  let hitstop = false;
  let impactFlash = 0;
  for (const hi of HEAVY_IMPACTS) {
    const dt = t - hi;
    if (dt >= 0 && dt < 0.068) {
      hitstop = true;
      impactFlash = Math.max(impactFlash, 1 - dt / 0.068);
    }
  }

  // Tactile micro camera shake on EVERY physical slam
  const modShake = MODULE_GRABS.reduce((acc, g) => acc + impactRing(t, g.slam, 24, 65) * 3.2, 0);
  const skillShake = SKILL_GRABS.reduce((acc, g) => acc + impactRing(t, g.slam, 19, 68) * 5.8, 0);

  const shakeX =
    modShake * 0.7 +
    skillShake +
    impactRing(t, timing.opening.logoCollision, 22, 60) * 4.2 +
    impactRing(t, CUT_SEQ.cut1, 22, 70) * 4.8 +
    impactRing(t, CUT_SEQ.cut2, 22, 75) * -5.2 +
    impactRing(t, CUT_SEQ.snapSlam, 18, 55) * -7.2 +
    impactRing(t, TYPING_FIX.stampSlam, 20, 60) * 4.8;
  const shakeY =
    modShake +
    skillShake * 0.85 +
    impactRing(t, timing.opening.logoCollision, 22, 60) * 3.5 +
    impactRing(t, CUT_SEQ.cut1, 22, 65) * 3.2 +
    impactRing(t, CUT_SEQ.cut2, 22, 68) * 3.6 +
    impactRing(t, CUT_SEQ.snapSlam, 20, 50) * 3.5 +
    impactRing(t, TYPING_FIX.ctrlZSlam, 22, 65) * 5.2 +
    impactRing(t, TYPING_FIX.stampSlam, 20, 58) * 4.2 +
    impactRing(t, timing.deploy.press, 22, 62) * 3.8;

  return {
    frame: f,
    t,
    settledT,
    kind,
    cut1,
    cut2,
    bugGrab,
    bugThrow,
    bugPoof,
    rippleSnap,
    snapBounce,
    captionText,
    captionFixed,
    playheadX,
    editingPosition,
    tab: t < 8.15 ? 0 : t < 11.75 ? 1 : 2,
    zoom,
    focusX,
    focusY,
    shakeX,
    shakeY,
    hitstop,
    impactFlash,
    thinkGlow,
    speedBoost,
    bouncePunch,
    gravity,
    beatPhase,
    beatPulse,
    dropActive,
    ending,
    exportProgress: progress(t, timing.deploy.press, timing.deploy.done),
  };
};

export type FilmState = ReturnType<typeof stateAt>;

/** Zero-state 14-frame weighted camera damper + Beat 7 120 BPM zoom-pump + crisp tactile micro-shake! */
export const cameraAt = (frame: number) => {
  const from = Math.max(0, frame - 13);
  let z = 0;
  let x = 0;
  let y = 0;
  let sum = 0;
  for (let f = from; f <= frame; f++) {
    const w = f - from + 1;
    const s = stateAt(f);
    z += s.zoom * w;
    x += s.focusX * w;
    y += s.focusY * w;
    sum += w;
  }
  const cur = stateAt(frame);
  const baseZ = z / sum;
  // Beat 7 120 BPM kick-synced camera pump (zooms gently around screen center!)
  const pump = cur.dropActive ? cur.beatPulse * 0.042 : 0;
  const finalZ = baseZ + pump;
  const pumpOffsetX = -640 * pump;
  const pumpOffsetY = -360 * pump;
  return {
    zoom: finalZ,
    x: x / sum + pumpOffsetX + cur.shakeX,
    y: y / sum + pumpOffsetY + cur.shakeY,
  };
};
