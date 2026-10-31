import { describe, expect, it } from "vitest";
import { accumulate, accumulateAway, windowScore, attentionPercent, blinkRatePerMin, classifyFrame, emptyTotals, DEFAULT_ATTENTION, BlinkDetector } from "@/lib/attention";
import { scoreAnswers, topPreferences, QUESTIONS } from "@/lib/quiz";
import { clampCompleted } from "@/routes/study";

describe("attention rules", () => {
  it("wasting time in another tab lowers focus", () => {
    const t = accumulateAway(accumulate(emptyTotals(), "attentive", true, 10000, null), "distraction", 10000);
    expect(attentionPercent(t.attentiveMs, t.validMs)).toBe(50);
  });
  it("studying in another tab does not lower focus", () => {
    const t = accumulateAway(accumulate(emptyTotals(), "attentive", true, 10000, null), "study", 10000);
    expect(attentionPercent(t.attentiveMs, t.validMs)).toBe(100);
    expect(t.validMs).toBe(10000);
  });
  it("away distractions also lower the rolling score, clipped to its window", () => {
    expect(windowScore([{ t: 40000, dt: 40000, cls: "inattentive" }, { t: 50000, dt: 10000, cls: "attentive" }], 50000, 30000, 10000)).toBe(33.3);
  });
  it("percentage = attentive / valid × 100", () => {
    expect(attentionPercent(30000, 60000)).toBe(50);
  });
  it("insufficient valid data returns null", () => {
    expect(attentionPercent(5000, 5000, 10000)).toBeNull();
  });
  it("missing face lowers the score when enabled", () => {
    let t = emptyTotals();
    t = accumulate(t, "attentive", true, 1000, null, true);
    t = accumulate(t, "noFace", false, 1000, "attentive", true);
    expect(attentionPercent(t.attentiveMs, t.validMs)).toBe(50);
  });
  it("missing face is excluded from valid time when disabled", () => {
    let t = emptyTotals();
    t = accumulate(t, "attentive", true, 1000, null);
    t = accumulate(t, "noFace", false, 1000, "attentive");
    expect(t.validMs).toBe(1000);
    expect(t.noFaceMs).toBe(1000);
    expect(t.noFaceIntervals).toBe(1);
  });
  it("head turned past yaw threshold is inattentive", () => {
    expect(classifyFrame({ facePresent: true, yaw: 40, pitch: 0, gaze: 0, ear: 0.3, eyesClosedMs: 0 }, DEFAULT_ATTENTION)).toBe("inattentive");
  });
  it("blink counted once for a 150ms closure", () => {
    const b = new BlinkDetector(0.2);
    b.update(0.3, 0); b.update(0.1, 100); b.update(0.1, 200); b.update(0.3, 250); b.update(0.3, 300);
    expect(b.blinks).toBe(1);
  });
  it("blink rate needs 30s of observation", () => {
    expect(blinkRatePerMin(5, 20000)).toBeNull();
    expect(blinkRatePerMin(15, 60000)).toBe(15);
  });
});

describe("study counter", () => {
  it("never exceeds target or goes below 0", () => {
    expect(clampCompleted(21, 20)).toBe(20);
    expect(clampCompleted(-1, 20)).toBe(0);
  });
});

describe("quiz scoring", () => {
  it("all visual answers give visual 100% and single profile", () => {
    const answers = QUESTIONS.map((q) => q.options.findIndex((o) => (o.points.visual ?? 0) > 0));
    const s = scoreAnswers(answers);
    expect(s.visual).toBe(100);
    expect(topPreferences(s).mixed).toBe(false);
  });
});
