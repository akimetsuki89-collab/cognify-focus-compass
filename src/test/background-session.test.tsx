import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useFocusSession } from "@/hooks/useFocusSession";
import { DEFAULT_SETTINGS } from "@/lib/data";

const tracking = vi.hoisted(() => ({ ear: 0.3, face: true, detect: vi.fn() }));
vi.mock("@/lib/attention", async (original) => ({
  ...await original<typeof import("@/lib/attention")>(),
  eyeAspectRatio: () => tracking.ear,
  irisOffset: () => 0,
  headPoseFromMatrix: () => ({ yaw: 0, pitch: 0 }),
}));
vi.mock("@mediapipe/tasks-vision", () => ({
  FilesetResolver: { forVisionTasks: vi.fn(async () => ({})) },
  FaceLandmarker: { createFromOptions: vi.fn(async () => ({ detectForVideo: tracking.detect })) },
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
});

it("records a 150ms blink and missing-face time in another tab without double-counting focus", async () => {
  let now = 1000;
  let next: FrameRequestCallback | undefined;
  tracking.face = true;
  tracking.ear = 0.3;
  tracking.detect.mockImplementation(() => ({ faceLandmarks: tracking.face ? [Array.from({ length: 478 }, () => ({ x: 0, y: 0, z: 0 }))] : [] }));
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => { next = cb; return 1; });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => { next = undefined; });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "readyState", "get").mockReturnValue(4);
  vi.spyOn(HTMLMediaElement.prototype, "currentTime", "get").mockImplementation(() => now / 1000);
  const stop = vi.fn();
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop }] })) } });
  const floatingDocument = document.implementation.createHTMLDocument();
  Object.defineProperty(floatingDocument, "hidden", { configurable: true, value: false });
  const floating = new EventTarget() as EventTarget & { document: Document; closed: boolean; close: () => void; requestAnimationFrame: typeof requestAnimationFrame; cancelAnimationFrame: typeof cancelAnimationFrame };
  Object.assign(floating, {
    document: floatingDocument, closed: false,
    close: vi.fn(() => { floating.closed = true; floating.dispatchEvent(new Event("pagehide")); }),
    requestAnimationFrame: vi.fn((cb: FrameRequestCallback) => { next = cb; return 2; }),
    cancelAnimationFrame: vi.fn(() => { next = undefined; }),
  });
  vi.stubGlobal("documentPictureInPicture", { requestWindow: vi.fn(async () => floating) });
  const save = vi.fn();
  const { result } = renderHook(() => useFocusSession(DEFAULT_SETTINGS, save));
  result.current.videoRef.current = document.createElement("video");
  await act(async () => { await result.current.start({ useCamera: true, goal: "Revision", subject: "Physics" }); });
  const frame = (at: number, ear = 0.3) => {
    now = at; tracking.ear = ear;
    const callback = next;
    expect(callback).toBeTypeOf("function");
    act(() => callback?.(now));
  };
  frame(1000);
  frame(1100);
  await act(async () => { await result.current.openFloatingCamera(); });
  expect(result.current.floatingCamera).toBe(true);
  const visibility = (hidden: boolean) => {
    Object.defineProperty(document, "hidden", { configurable: true, value: hidden });
    act(() => document.dispatchEvent(new Event("visibilitychange")));
  };
  visibility(true);
  frame(1200, 0.1);
  frame(1350, 0.3);
  tracking.face = false;
  frame(1400);
  frame(1500);
  visibility(false);
  act(() => result.current.logAway({ appId: null, name: "Studying", kind: "study" }));
  expect(result.current.live.totals.validMs).toBe(100);
  expect(result.current.live.totals.attentiveMs).toBe(100);
  expect(result.current.live.totals.noFaceMs).toBe(100);
  expect(tracking.detect).toHaveBeenCalled();
  act(() => { result.current.end(); });
  expect(save.mock.calls[0]?.[0].blinks).toBe(1);
  expect(save.mock.calls[0]?.[0].awayLog[0]).toMatchObject({ kind: "study", ms: 400 });
  expect(floating.close).toHaveBeenCalled();
  expect(stop).toHaveBeenCalled();
});