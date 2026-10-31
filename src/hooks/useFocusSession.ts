import { useCallback, useEffect, useRef, useState } from "react";
import {
  BlinkDetector,
  LEFT_EYE,
  RIGHT_EYE,
  accumulate,
  accumulateAway,
  classifyFrame,
  emptyTotals,
  eyeAspectRatio,
  headPoseFromMatrix,
  irisOffset,
  isScreenDirected,
  windowScore,
  type FrameClass,
  type Pt,
  type Totals,
} from "@/lib/attention";
import { uid, type AwayEntry, type SessionRecord, type Settings } from "@/lib/data";
import { openBackgroundCamera } from "@/lib/background-camera";

const MP_VERSION = "1.1.1";
const WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

export type Phase = "idle" | "starting" | "running" | "paused" | "completed";
export type CameraStatus = "off" | "permission" | "loading-model" | "ready" | "denied" | "error";

export interface LiveMetrics {
  activeMs: number;
  pausedMs: number;
  hiddenMs: number;
  tabHiddenCount: number;
  totals: Totals;
  blinks: number;
  face: "detected" | "none" | null;
  yaw: number | null;
  pitch: number | null;
  gaze: number | null;
  ear: number | null;
  cls: FrameClass | null;
  timeline: { t: number; score: number | null }[];
  windowScore: number | null;
}

const initialLive = (): LiveMetrics => ({
  activeMs: 0,
  pausedMs: 0,
  hiddenMs: 0,
  tabHiddenCount: 0,
  totals: emptyTotals(),
  blinks: 0,
  face: null,
  yaw: null,
  pitch: null,
  gaze: null,
  ear: null,
  cls: null,
  timeline: [],
  windowScore: null,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let landmarkerPromise: Promise<any> | null = null;
async function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks(WASM_URL);
      const opts = (delegate: "GPU" | "CPU") => ({
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: "VIDEO" as const,
        numFaces: 1,
        outputFacialTransformationMatrixes: true,
        outputFaceBlendshapes: false,
      });
      try {
        return await FaceLandmarker.createFromOptions(fileset, opts("GPU"));
      } catch {
        return await FaceLandmarker.createFromOptions(fileset, opts("CPU"));
      }
    })().catch((e) => {
      landmarkerPromise = null;
      throw e;
    });
  }
  return landmarkerPromise;
}

export function useFocusSession(settings: Settings, onSave: (r: SessionRecord) => void) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [camera, setCamera] = useState<CameraStatus>("off");
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState<LiveMetrics>(initialLive);
  const [record, setRecord] = useState<SessionRecord | null>(null);
  const [pendingAway, setPendingAway] = useState<{ at: number; ms: number } | null>(null);
  const [floatingCamera, setFloatingCamera] = useState(false);
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const awayQueue = useRef<{ at: number; ms: number; t: number }[]>([]);

  const s = useRef({
    settings,
    phase: "idle" as Phase,
    useCamera: true,
    stream: null as MediaStream | null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    landmarker: null as any,
    raf: 0,
    clock: null as Window | null,
    floating: null as Awaited<ReturnType<typeof openBackgroundCamera>> | null,
    startedAt: 0,
    activeAccum: 0,
    runStart: 0,
    pausedAccum: 0,
    pauseStart: 0,
    hiddenAccum: 0,
    hiddenStart: 0,
    tabHiddenCount: 0,
    lastT: null as number | null,
    lastVideoTime: -1,
    prevCls: null as FrameClass | null,
    prevInterval: null as FrameClass | null,
    totals: emptyTotals(),
    blink: new BlinkDetector(settings.earThreshold),
    samples: [] as { t: number; dt: number; cls: FrameClass }[],
    timeline: [] as { t: number; score: number | null }[],
    lastTimelineAt: 0,
    frame: { face: null as LiveMetrics["face"], yaw: null as number | null, pitch: null as number | null, gaze: null as number | null, ear: null as number | null, cls: null as FrameClass | null },
    away: [] as AwayEntry[],
    meta: { goal: "", subject: "", taskId: undefined as string | undefined },
    onSave,
  });
  s.current.settings = settings;
  s.current.onSave = onSave;

  const activeMs = () => {
    const r = s.current;
    return r.activeAccum + (r.phase === "running" ? performance.now() - r.runStart : 0);
  };

  const stopCamera = useCallback(() => {
    const r = s.current;
    (r.clock ?? window).cancelAnimationFrame(r.raf);
    r.floating?.window.close();
    r.floating = null;
    r.clock = null;
    setFloatingCamera(false);
    r.stream?.getTracks().forEach((t) => t.stop());
    r.stream = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    const c = canvasRef.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setCamera("off");
  }, []);

  const drawOverlay = (lm: Pt[] | null) => {
    const c = canvasRef.current;
    const v = videoRef.current;
    if (!c || !v) return;
    if (c.width !== v.videoWidth) c.width = v.videoWidth;
    if (c.height !== v.videoHeight) c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    if (!lm || !s.current.settings.overlay) return;
    const color = getComputedStyle(document.documentElement).getPropertyValue("--primary-glow").trim() || "lime";
    ctx.fillStyle = color;
    for (let i = 0; i < lm.length; i += 2) {
      const p = lm[i];
      if (p) ctx.fillRect(p.x * c.width - 1, p.y * c.height - 1, 2, 2);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (const eye of [LEFT_EYE, RIGHT_EYE]) {
      ctx.beginPath();
      eye.forEach((idx, k) => {
        const p = lm[idx];
        if (!p) return;
        if (k === 0) ctx.moveTo(p.x * c.width, p.y * c.height);
        else ctx.lineTo(p.x * c.width, p.y * c.height);
      });
      ctx.closePath();
      ctx.stroke();
    }
  };

  const loop = useCallback(() => {
    const r = s.current;
    if (r.phase !== "running" || !r.landmarker || !videoRef.current) return;
    const floating = r.floating && !r.floating.window.closed ? r.floating : null;
    if (document.hidden && (!floating || floating.window.document.hidden)) return;
    const v = floating?.video ?? videoRef.current;
    const now = performance.now();
    if (v.readyState >= 2 && v.currentTime !== r.lastVideoTime) {
      r.lastVideoTime = v.currentTime;
      // Never interpret a stalled camera's delayed eye reopening as a blink.
      if (r.lastT !== null && now - r.lastT > 1000) r.blink.update(null, now);
      let cls: FrameClass = "unavailable";
      let screen = false;
      try {
        const res = r.landmarker.detectForVideo(v, now);
        const lm: Pt[] | undefined = res.faceLandmarks?.[0];
        if (!lm) {
          r.blink.update(null, now);
          r.frame = { face: "none", yaw: null, pitch: null, gaze: null, ear: null, cls: "noFace" };
          cls = "noFace";
          drawOverlay(null);
        } else {
          const pose = headPoseFromMatrix(res.facialTransformationMatrixes?.[0]?.data);
          const el = eyeAspectRatio(lm, LEFT_EYE);
          const er = eyeAspectRatio(lm, RIGHT_EYE);
          const ear = el !== null && er !== null ? (el + er) / 2 : null;
          r.blink.update(ear, now);
          const f = {
            facePresent: true,
            yaw: pose?.yaw ?? null,
            pitch: pose?.pitch ?? null,
            gaze: irisOffset(lm),
            ear,
            eyesClosedMs: r.blink.closedFor(now),
          };
          cls = classifyFrame(f, r.settings);
          screen = isScreenDirected(f, r.settings);
          r.frame = { face: "detected", yaw: f.yaw, pitch: f.pitch, gaze: f.gaze, ear, cls };
          drawOverlay(lm);
        }
      } catch {
        cls = "unavailable";
        r.frame = { ...r.frame, cls: "unavailable" };
      }
      if (r.lastT !== null) {
        const dt = now - r.lastT;
        // Large gaps (stalls) are counted as unavailable tracking, never attentive.
        const c = dt > 1000 ? "unavailable" : (r.prevCls ?? cls);
        const previous = r.totals;
        r.totals = accumulate(previous, c, screen && c !== "unavailable", dt, r.prevInterval, r.settings.noFaceIsDistracted);
        // Keep camera diagnostics/blinks while away, but let the return label
        // decide focus attribution. This avoids charging the same time twice.
        if (document.hidden) {
          r.totals = { ...r.totals, attentiveMs: previous.attentiveMs, validMs: previous.validMs, screenDirectedMs: previous.screenDirectedMs };
        }
        r.prevInterval = c;
        if (!document.hidden) r.samples.push({ t: now, dt, cls: c });
      }
      r.lastT = now;
      r.prevCls = cls;
    }
    if (floating) floating.status.textContent = `${r.phase === "running" ? "Live" : "Paused"} · ${r.frame.face === "detected" ? "Face detected" : "No face detected"} · ${r.blink.blinks} blinks`;
    r.clock = floating?.window ?? window;
    r.raf = r.clock.requestAnimationFrame(loop);
  }, []);

  const openFloatingCamera = useCallback(async () => {
    const r = s.current;
    if (!r.stream || r.floating) return;
    setBackgroundError(null);
    try {
      const floating = await openBackgroundCamera(r.stream);
      if (!r.stream || (r.phase !== "running" && r.phase !== "paused")) { floating.window.close(); return; }
      (r.clock ?? window).cancelAnimationFrame(r.raf);
      r.floating = floating;
      r.lastVideoTime = -1;
      r.lastT = null;
      setFloatingCamera(true);
      floating.window.addEventListener("pagehide", () => {
        if (r.floating !== floating) return;
        floating.window.cancelAnimationFrame(r.raf);
        r.floating = null;
        r.clock = window;
        r.lastT = null;
        r.lastVideoTime = -1;
        r.blink.update(null, performance.now());
        setFloatingCamera(false);
        if (r.phase === "running") r.raf = window.requestAnimationFrame(loop);
      }, { once: true });
      if (r.phase === "running") loop();
      else floating.status.textContent = "Cognify · Session paused";
    } catch (e) {
      setBackgroundError(e instanceof Error ? e.message : "The floating camera could not open in this browser.");
    }
  }, [loop]);

  // Live UI refresh + timeline sampling (timestamp-based, not frame-counted)
  useEffect(() => {
    if (phase !== "running" && phase !== "paused") return;
    const id = window.setInterval(() => {
      const r = s.current;
      const now = performance.now();
      const windowMs = r.settings.windowSec * 1000;
      r.samples = r.samples.filter((x) => x.t >= now - windowMs);
      const ws = r.useCamera ? windowScore(r.samples, now, windowMs, r.settings.minValidSec * 1000, r.settings.noFaceIsDistracted) : null;
      if (r.phase === "running" && r.useCamera && now - r.lastTimelineAt >= 2000) {
        r.lastTimelineAt = now;
        r.timeline = [...r.timeline, { t: Math.round(activeMs() / 1000), score: ws }];
      }
      setLive({
        activeMs: activeMs(),
        pausedMs: r.pausedAccum + (r.phase === "paused" ? now - r.pauseStart : 0),
        hiddenMs: r.hiddenAccum + (r.hiddenStart ? now - r.hiddenStart : 0),
        tabHiddenCount: r.tabHiddenCount,
        totals: r.totals,
        blinks: r.blink.blinks,
        ...r.frame,
        timeline: r.timeline,
        windowScore: ws,
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [phase]);

  // Page Visibility API — hidden-tab time recorded separately.
  useEffect(() => {
    const onVis = () => {
      const r = s.current;
      if (r.phase !== "running" && r.phase !== "paused") return;
      if (document.hidden) {
        r.tabHiddenCount += 1;
        r.hiddenStart = performance.now();
        r.lastT = null; // don't attribute the hidden gap to any frame class
        (r.clock ?? window).cancelAnimationFrame(r.raf);
        if (r.phase === "running" && r.useCamera) loop();
      } else if (r.hiddenStart) {
        const ms = performance.now() - r.hiddenStart;
        r.hiddenAccum += ms;
        if (r.phase === "running" && ms > 0) {
          const p = { at: Date.now(), ms: Math.round(ms), t: performance.now() };
          awayQueue.current.push(p);
          setPendingAway(awayQueue.current[0] ?? null);
        }
        r.hiddenStart = 0;
        r.lastT = null;
        r.prevCls = null;
        if (!r.floating) r.blink.update(null, performance.now());
        if (r.phase === "running" && r.useCamera) {
          (r.clock ?? window).cancelAnimationFrame(r.raf);
          loop();
        }
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [loop]);

  const setP = (p: Phase) => {
    s.current.phase = p;
    setPhase(p);
  };

  const start = useCallback(
    async (opts: { useCamera: boolean; goal: string; subject: string; taskId?: string | undefined }) => {
      const r = s.current;
      setError(null);
      setRecord(null);
      awayQueue.current = [];
      setPendingAway(null);
      Object.assign(r, {
        useCamera: opts.useCamera,
        meta: { goal: opts.goal, subject: opts.subject, taskId: opts.taskId },
        activeAccum: 0,
        pausedAccum: 0,
        hiddenAccum: 0,
        hiddenStart: 0,
        tabHiddenCount: 0,
        totals: emptyTotals(),
        blink: new BlinkDetector(r.settings.earThreshold),
        samples: [],
        away: [],
        timeline: [],
        lastT: null,
        prevCls: null,
        prevInterval: null,
        lastVideoTime: -1,
        frame: { face: null, yaw: null, pitch: null, gaze: null, ear: null, cls: null },
      });
      setLive(initialLive());
      setP("starting");
      if (opts.useCamera) {
        try {
          if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser does not support camera access.");
          setCamera("permission");
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
            audio: false,
          });
          r.stream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play().catch(() => {});
          }
          setCamera("loading-model");
          r.landmarker = await getLandmarker();
          setCamera("ready");
        } catch (e) {
          const err = e as Error;
          const denied = err?.name === "NotAllowedError" || err?.name === "SecurityError";
          setCamera(denied ? "denied" : "error");
          setError(
            denied
              ? "Camera permission was denied. Allow camera access in your browser settings, or start a timer-only session."
              : `Face tracking could not start: ${err?.message ?? "unknown error"}. You can still use a timer-only session.`,
          );
          stopCamera();
          setCamera(denied ? "denied" : "error");
          setP("idle");
          return;
        }
      }
      r.startedAt = Date.now();
      r.runStart = performance.now();
      r.lastTimelineAt = performance.now();
      setP("running");
      if (opts.useCamera) r.raf = requestAnimationFrame(loop);
    },
    [loop, stopCamera],
  );

  const pause = useCallback(() => {
    const r = s.current;
    if (r.phase !== "running") return;
    r.activeAccum += performance.now() - r.runStart;
    r.pauseStart = performance.now();
    (r.clock ?? window).cancelAnimationFrame(r.raf);
    if (r.floating) r.floating.status.textContent = "Cognify · Session paused";
    r.lastT = null;
    setP("paused");
  }, []);

  const resume = useCallback(() => {
    const r = s.current;
    if (r.phase !== "paused") return;
    r.pausedAccum += performance.now() - r.pauseStart;
    r.runStart = performance.now();
    r.lastT = null;
    setP("running");
    if (r.useCamera) loop();
  }, [loop]);

  const end = useCallback(() => {
    const r = s.current;
    if (r.phase !== "running" && r.phase !== "paused") return null;
    const now = performance.now();
    if (r.phase === "running") r.activeAccum += now - r.runStart;
    if (r.phase === "paused") r.pausedAccum += now - r.pauseStart;
    if (r.hiddenStart) {
      r.hiddenAccum += now - r.hiddenStart;
      r.hiddenStart = 0;
    }
    stopCamera();
    const rec: SessionRecord = {
      id: uid(),
      startedAt: r.startedAt,
      endedAt: Date.now(),
      goal: r.meta.goal,
      subject: r.meta.subject,
      taskId: r.meta.taskId,
      cameraUsed: r.useCamera,
      totalMs: Math.round(r.activeAccum),
      pausedMs: Math.round(r.pausedAccum),
      hiddenMs: Math.round(r.hiddenAccum),
      tabHiddenCount: r.tabHiddenCount,
      ...Object.fromEntries(Object.entries(r.totals).map(([k, v]) => [k, Math.round(v)])),
      blinks: r.blink.blinks,
      avgBlinkMs: r.blink.durations.length
        ? Math.round(r.blink.durations.reduce((a, b) => a + b, 0) / r.blink.durations.length)
        : null,
      timeline: r.timeline,
      awayLog: r.away,
    } as SessionRecord;
    setPendingAway(null);
    r.onSave(rec);
    setRecord(rec);
    setP("completed");
    return rec;
  }, [stopCamera]);

  // Stop camera / save session when leaving the page.
  useEffect(() => {
    return () => {
      end();
      stopCamera();
    };
  }, [end, stopCamera]);

  const logAway = useCallback((entry: Omit<AwayEntry, "at" | "ms">) => {
    const p = awayQueue.current.shift();
    if (!p) return;
    const r = s.current;
    r.away = [...r.away, { ...entry, at: p.at, ms: p.ms }];
    if (r.useCamera) {
      r.totals = accumulateAway(r.totals, entry.kind, p.ms);
      if (entry.kind === "distraction") r.samples.push({ t: p.t, dt: p.ms, cls: "inattentive" });
      const ws = windowScore(r.samples, performance.now(), r.settings.windowSec * 1000, r.settings.minValidSec * 1000, r.settings.noFaceIsDistracted);
      setLive((prev) => ({ ...prev, totals: r.totals, windowScore: ws }));
    }
    setPendingAway(awayQueue.current[0] ?? null);
  }, []);

  return { floatingCamera, backgroundError, openFloatingCamera, pendingAway, logAway, awayLog: () => s.current.away, videoRef, canvasRef, phase, camera, error, live, record, start, pause, resume, end, reset: () => setP("idle") };
}
