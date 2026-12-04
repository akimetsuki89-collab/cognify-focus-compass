export type AmbientKind = "none" | "rain" | "forest" | "ocean";
export type StudyActivity = "reading" | "mathematics" | "memorization" | "writing" | "research" | "general" | "relaxation";

export type StudyAudioSettings = {
  activity: StudyActivity;
  beatHz: number;
  ambient: AmbientKind;
  volume: number;
  durationMinutes: number;
};

export const DEFAULT_STUDY_AUDIO: StudyAudioSettings = {
  activity: "general",
  beatHz: 10,
  ambient: "rain",
  volume: 0.12,
  durationMinutes: 25,
};

export const ACTIVITIES: { id: StudyActivity; label: string }[] = [
  { id: "reading", label: "Deep reading" },
  { id: "mathematics", label: "Mathematics" },
  { id: "memorization", label: "Memorization" },
  { id: "writing", label: "Writing" },
  { id: "research", label: "Scientific research" },
  { id: "general", label: "General studying" },
  { id: "relaxation", label: "Relaxation" },
];

export const AMBIENTS: { id: AmbientKind; label: string }[] = [
  { id: "none", label: "No ambient sound" },
  { id: "rain", label: "Gentle rain" },
  { id: "forest", label: "Forest ambience" },
  { id: "ocean", label: "Ocean waves" },
];

export const FREQUENCY_GUIDES = [
  { name: "ALPHA", range: "8–12 Hz", beatHz: 10, association: "Relaxed wakefulness", use: "Calm reading and general studying", limitation: "Research is mixed; a perceived beat does not guarantee a change in attention." },
  { name: "BETA", range: "13–20 Hz", beatHz: 14, association: "Alertness and active thinking", use: "Analytical work and problem-solving", limitation: "Studies vary in methods and results; it is not a proven performance aid." },
  { name: "GAMMA", range: "30–40 Hz", beatHz: 40, association: "Higher-frequency brain activity", use: "Optional experiment for complex cognitive tasks", limitation: "Evidence for cognitive benefits from binaural gamma stimulation remains uncertain." },
  { name: "THETA", range: "4–7 Hz", beatHz: 5.5, association: "Drowsiness and relaxation", use: "Optional relaxation breaks; not the default for demanding study", limitation: "People respond differently; this is not a reliable way to induce a brain state." },
] as const;

export type Recommendation = {
  beatHz: number;
  ambient: AmbientKind;
  volume: number;
  durationMinutes: number;
  reason: string;
};

const RECOMMENDATIONS: Record<StudyActivity, Recommendation> = {
  reading: { beatHz: 10, ambient: "rain", volume: 0.12, durationMinutes: 25, reason: "An alpha-range starting point with gentle rain for a calm reading environment." },
  mathematics: { beatHz: 14, ambient: "rain", volume: 0.1, durationMinutes: 25, reason: "A beta-range starting point for an alert study environment; keep the ambient layer quiet." },
  memorization: { beatHz: 10, ambient: "forest", volume: 0.12, durationMinutes: 25, reason: "An alpha-range starting point with soft nature ambience for revision." },
  writing: { beatHz: 10, ambient: "forest", volume: 0.1, durationMinutes: 25, reason: "A calm alpha-range starting point; adjust or turn the ambience off if it distracts you." },
  research: { beatHz: 40, ambient: "none", volume: 0.08, durationMinutes: 25, reason: "An optional gamma-range experiment with minimal background sound; cognitive benefits are uncertain." },
  general: { beatHz: 10, ambient: "rain", volume: 0.12, durationMinutes: 25, reason: "A calm alpha-range starting point for general study, not a proven optimal combination." },
  relaxation: { beatHz: 5.5, ambient: "ocean", volume: 0.1, durationMinutes: 10, reason: "A theta-range option for a short relaxation break, not a demanding study block." },
};

export function getRecommendation(activity: StudyActivity): Recommendation {
  return RECOMMENDATIONS[activity];
}

type Playback = {
  context: AudioContext;
  sources: AudioScheduledSourceNode[];
  master: GainNode;
  left: OscillatorNode;
  right: OscillatorNode;
  ambientFilter: BiquadFilterNode | null;
  ambientGain: GainNode | null;
  timer: number;
  onEnded?: () => void;
};

let playback: Playback | null = null;

/** Starts locally synthesized stereo tones and an optional noise-based ambience; no audio is uploaded. */
export async function playStudyAudio(settings: StudyAudioSettings, onEnded?: () => void) {
  stopStudyAudio();
  const context = new AudioContext();
  await context.resume();
  const master = context.createGain();
  master.gain.value = clamp(settings.volume, 0, 0.3);
  master.connect(context.destination);

  const left = context.createOscillator();
  const right = context.createOscillator();
  const leftPan = context.createStereoPanner();
  const rightPan = context.createStereoPanner();
  const toneGain = context.createGain();
  left.type = "sine";
  right.type = "sine";
  left.frequency.value = 200;
  right.frequency.value = 200 + settings.beatHz;
  leftPan.pan.value = -1;
  rightPan.pan.value = 1;
  toneGain.gain.value = 0.35;
  left.connect(leftPan).connect(toneGain);
  right.connect(rightPan).connect(toneGain);
  toneGain.connect(master);
  left.start();
  right.start();
  const sources: AudioScheduledSourceNode[] = [left, right];
  let ambientFilter: BiquadFilterNode | null = null;
  let ambientGain: GainNode | null = null;

  if (settings.ambient !== "none") {
    const buffer = context.createBuffer(2, context.sampleRate * 6, context.sampleRate);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const samples = buffer.getChannelData(channel);
      let brown = 0;
      for (let i = 0; i < samples.length; i++) {
        const white = Math.random() * 2 - 1;
        brown = (brown + 0.02 * white) / 1.02;
        samples[i] = settings.ambient === "ocean" ? brown * 3.5 : settings.ambient === "forest" ? brown * 2.2 : white * 0.45 + brown * 0.8;
      }
    }
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    ambientFilter = context.createBiquadFilter();
    ambientFilter.type = settings.ambient === "rain" ? "bandpass" : "lowpass";
    ambientFilter.frequency.value = settings.ambient === "rain" ? 950 : settings.ambient === "forest" ? 680 : 340;
    ambientFilter.Q.value = settings.ambient === "rain" ? 0.5 : 0.7;
    ambientGain = context.createGain();
    ambientGain.gain.value = settings.ambient === "rain" ? 0.22 : settings.ambient === "forest" ? 0.3 : 0.24;
    noise.connect(ambientFilter).connect(ambientGain).connect(master);
    noise.start();
    sources.push(noise);
    if (settings.ambient !== "rain") {
      const lfo = context.createOscillator();
      const depth = context.createGain();
      lfo.frequency.value = settings.ambient === "ocean" ? 0.09 : 0.22;
      depth.gain.value = settings.ambient === "ocean" ? 0.15 : 0.04;
      lfo.connect(depth).connect(ambientGain.gain);
      lfo.start();
      sources.push(lfo);
    }
  }

  const state: Playback = {
    context, sources, master, left, right, ambientFilter, ambientGain, timer: 0,
    ...(onEnded ? { onEnded } : {}),
  };
  state.timer = window.setTimeout(() => stopStudyAudio(), Math.max(1, settings.durationMinutes) * 60_000);
  playback = state;
}

export function stopStudyAudio() {
  const current = playback;
  playback = null;
  if (!current) return;
  window.clearTimeout(current.timer);
  current.sources.forEach((source) => {
    try { source.stop(); } catch { /* already stopped */ }
  });
  void current.context.close();
  current.onEnded?.();
}

export function setStudyAudioVolume(volume: number) {
  if (!playback) return;
  playback.master.gain.setTargetAtTime(clamp(volume, 0, 0.3), playback.context.currentTime, 0.08);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
