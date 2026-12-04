import { describe, expect, it } from "vitest";
import { ACTIVITIES, FREQUENCY_GUIDES, getRecommendation } from "@/lib/study-audio";

describe("study audio recommendations", () => {
  it("recommends a 10 Hz alpha starting point with rain for deep reading", () => {
    expect(getRecommendation("reading")).toMatchObject({ beatHz: 10, ambient: "rain", durationMinutes: 25 });
  });
  it("recommends 14 Hz with quiet rain for mathematics", () => {
    expect(getRecommendation("mathematics")).toMatchObject({ beatHz: 14, ambient: "rain", volume: 0.1 });
  });
  it("recommends a 10 Hz alpha starting point with forest ambience for memorization", () => {
    expect(getRecommendation("memorization")).toMatchObject({ beatHz: 10, ambient: "forest" });
  });
  it("keeps complex-research audio at 40 Hz with no ambient layer", () => {
    expect(getRecommendation("research")).toMatchObject({ beatHz: 40, ambient: "none", volume: 0.08 });
  });
  it("uses a 5.5 Hz theta option and ocean ambience for a short relaxation break", () => {
    expect(getRecommendation("relaxation")).toMatchObject({ beatHz: 5.5, ambient: "ocean", durationMinutes: 10 });
  });
  it("offers all requested activity choices", () => {
    expect(ACTIVITIES.map((activity) => activity.id)).toEqual([
      "reading", "mathematics", "memorization", "writing", "research", "general", "relaxation",
    ]);
  });
  it("keeps the educational frequency ranges from the brief", () => {
    expect(FREQUENCY_GUIDES.map((guide) => [guide.name, guide.range])).toEqual([
      ["ALPHA", "8–12 Hz"], ["BETA", "13–20 Hz"], ["GAMMA", "30–40 Hz"], ["THETA", "4–7 Hz"],
    ]);
  });
});
