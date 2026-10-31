/**
 * Transparent, rule-based visual-attention estimator.
 * Pure functions only — no React, no camera. Unit-tested in src/test/attention.test.ts.
 *
 * Score = estimated attentive duration / valid observation duration × 100
 * A frame interval is "valid" when a face was detected and pose could be computed.
 * Missing-face time lowers focus when enabled; labeled away distractions also
 * count as inattentive. Study-away, unavailable and paused time are excluded.
 */

export type Pt = { x: number; y: number; z?: number };

export interface AttentionSettings {
  yawThreshold: number; // degrees
  pitchThreshold: number; // degrees
  gazeThreshold: number; // 0..0.5 iris offset from eye centre
  earThreshold: number; // eye-aspect-ratio below which eye is closed
  closedEyesMaxMs: number; // eyes closed longer than this => not attentive
  windowSec: number; // rolling window for the live timeline
  minValidSec: number; // min valid observation before showing a score
  noFaceIsDistracted: boolean; // count missing-face time as not attentive (lowers score)
}

export const DEFAULT_ATTENTION: AttentionSettings = {
  yawThreshold: 25,
  pitchThreshold: 20,
  gazeThreshold: 0.2,
  earThreshold: 0.2,
  closedEyesMaxMs: 1200,
  windowSec: 30,
  minValidSec: 10,
  noFaceIsDistracted: true,
};

// MediaPipe Face Mesh landmark indices
export const LEFT_EYE = [33, 160, 158, 133, 153, 144];
export const RIGHT_EYE = [362, 385, 387, 263, 373, 380];
export const LEFT_IRIS = 468;
export const RIGHT_IRIS = 473;

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** Eye aspect ratio (Soukupová & Čech, 2016). */
export function eyeAspectRatio(lm: Pt[], idx: number[]): number | null {
  const p = idx.map((i) => lm[i]);
  if (p.some((x) => !x)) return null;
  const [a, b, c, d, e, f] = p as [Pt, Pt, Pt, Pt, Pt, Pt];
  const horiz = dist(a, d);
  if (horiz === 0) return null;
  return (dist(b, f) + dist(c, e)) / (2 * horiz);
}

/** Yaw / pitch in degrees from MediaPipe's 4x4 column-major facial transformation matrix. */
export function headPoseFromMatrix(m: ArrayLike<number> | null | undefined) {
  if (!m || m.length < 16) return null;
  const r20 = m[2]!;
  const r21 = m[6]!;
  const r22 = m[10]!;
  const yaw = (Math.asin(Math.max(-1, Math.min(1, -r20))) * 180) / Math.PI;
  const pitch = (Math.atan2(r21, r22) * 180) / Math.PI;
  return { yaw, pitch };
}

/** Horizontal iris offset from eye centre (0 = centred, 0.5 = at a corner). */
export function irisOffset(lm: Pt[]): number | null {
  const l = lm[LEFT_IRIS];
  const r = lm[RIGHT_IRIS];
  if (!l || !r) return null;
  const ratio = (iris: Pt, a: Pt, b: Pt) => {
    const w = b.x - a.x;
    if (Math.abs(w) < 1e-6) return null;
    return (iris.x - a.x) / w;
  };
  const lr = ratio(l, lm[33]!, lm[133]!);
  const rr = ratio(r, lm[362]!, lm[263]!);
  if (lr === null || rr === null) return null;
  return Math.abs((lr + rr) / 2 - 0.5);
}

export interface FrameFeatures {
  facePresent: boolean;
  yaw: number | null;
  pitch: number | null;
  gaze: number | null;
  ear: number | null;
  eyesClosedMs: number; // how long eyes have been continuously closed
}

export type FrameClass = "attentive" | "inattentive" | "noFace" | "unavailable";

export function isScreenDirected(f: FrameFeatures, s: AttentionSettings): boolean {
  if (f.yaw === null || f.pitch === null) return false;
  return Math.abs(f.yaw) <= s.yawThreshold && Math.abs(f.pitch) <= s.pitchThreshold;
}

export function classifyFrame(f: FrameFeatures, s: AttentionSettings): FrameClass {
  if (!f.facePresent) return "noFace";
  if (f.yaw === null || f.pitch === null) return "unavailable";
  if (!isScreenDirected(f, s)) return "inattentive";
  if (f.gaze !== null && f.gaze > s.gazeThreshold) return "inattentive";
  if (f.eyesClosedMs > s.closedEyesMaxMs) return "inattentive";
  return "attentive";
}

/** Stateful blink detector with hysteresis; returns true once per completed blink. */
export class BlinkDetector {
  private closedSince: number | null = null;
  blinks = 0;
  durations: number[] = [];
  constructor(
    private threshold: number,
    private minMs = 50,
    private maxMs = 500,
  ) {}
  closedFor(t: number) {
    return this.closedSince === null ? 0 : t - this.closedSince;
  }
  update(ear: number | null, t: number): boolean {
    if (ear === null) {
      this.closedSince = null;
      return false;
    }
    if (ear < this.threshold) {
      if (this.closedSince === null) this.closedSince = t;
      return false;
    }
    // re-opened (small hysteresis margin)
    if (this.closedSince !== null && ear >= this.threshold * 1.05) {
      const d = t - this.closedSince;
      this.closedSince = null;
      if (d >= this.minMs && d <= this.maxMs) {
        this.blinks++;
        this.durations.push(d);
        return true;
      }
    }
    return false;
  }
}

export interface Totals {
  validMs: number;
  attentiveMs: number;
  screenDirectedMs: number;
  noFaceMs: number;
  unavailableMs: number;
  noFaceIntervals: number;
}

export const emptyTotals = (): Totals => ({
  validMs: 0,
  attentiveMs: 0,
  screenDirectedMs: 0,
  noFaceMs: 0,
  unavailableMs: 0,
  noFaceIntervals: 0,
});

/** Add one inter-frame interval (dt ms) classified by the state at its start. */
export function accumulate(
  t: Totals,
  cls: FrameClass,
  screenDirected: boolean,
  dt: number,
  prevCls: FrameClass | null,
  noFaceIsDistracted = false,
): Totals {
  const n = { ...t };
  if (cls === "attentive" || cls === "inattentive") {
    n.validMs += dt;
    if (cls === "attentive") n.attentiveMs += dt;
    if (screenDirected) n.screenDirectedMs += dt;
  } else if (cls === "noFace") {
    n.noFaceMs += dt;
    if (noFaceIsDistracted) n.validMs += dt; // counts in denominator, never as attentive
    if (prevCls !== "noFace") n.noFaceIntervals += 1;
  } else {
    n.unavailableMs += dt;
  }
  return n;
}

export function attentionPercent(attentiveMs: number, validMs: number, minValidMs = 0) {
  if (validMs <= 0 || validMs < minValidMs) return null;
  return Math.round((attentiveMs / validMs) * 1000) / 10;
}

/** User-labeled away time: study is neutral; wasting time lowers focus. */
export function accumulateAway(t: Totals, kind: "study" | "distraction" | "unknown", ms: number): Totals {
  return kind === "distraction" ? accumulate(t, "inattentive", false, ms, null) : t;
}

export function blinkRatePerMin(blinks: number, observedMs: number, minMs = 30000) {
  if (observedMs < minMs) return null;
  return Math.round((blinks / (observedMs / 60000)) * 10) / 10;
}

/** Rolling-window score from per-interval samples. */
export function windowScore(
  samples: { t: number; dt: number; cls: FrameClass }[],
  now: number,
  windowMs: number,
  minValidMs: number,
  noFaceIsDistracted = false,
) {
  let valid = 0;
  let att = 0;
  for (const s of samples) {
    const dt = Math.max(0, Math.min(s.t, now) - Math.max(s.t - s.dt, now - windowMs));
    if (dt === 0) continue;
    if (s.cls === "attentive" || s.cls === "inattentive" || (noFaceIsDistracted && s.cls === "noFace")) {
      valid += dt;
      if (s.cls === "attentive") att += dt;
    }
  }
  return attentionPercent(att, valid, minValidMs);
}
