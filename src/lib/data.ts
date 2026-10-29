import { useStore } from "./store";
import { DEFAULT_ATTENTION, type AttentionSettings } from "./attention";

export interface SessionRecord {
  id: string;
  startedAt: number;
  endedAt: number;
  goal: string;
  subject: string;
  taskId?: string | undefined;
  cameraUsed: boolean;
  totalMs: number; // active (excludes paused)
  pausedMs: number;
  validMs: number;
  attentiveMs: number;
  screenDirectedMs: number;
  noFaceMs: number;
  unavailableMs: number;
  hiddenMs: number;
  tabHiddenCount: number;
  noFaceIntervals: number;
  blinks: number;
  avgBlinkMs: number | null;
  timeline: { t: number; score: number | null }[];
  awayLog?: AwayEntry[] | undefined;
}

export type AppKind = "study" | "distraction";
export interface AppEntry { id: string; name: string; url: string; kind: AppKind }
export interface AwayEntry { at: number; ms: number; appId: string | null; name: string; kind: AppKind | "unknown" }
export interface SelfTest { id: string; date: number; topic: string; total: number; correct: number }

export type GoalType = "pages" | "questions" | "lessons" | "custom";

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  notes: string;
  plannedMinutes: number;
  goalType: GoalType;
  unitLabel: string;
  target: number;
  completed: number;
  createdAt: number;
  completedAt?: number | undefined;
}

export type ThemePref = "light" | "dark" | "system";

export interface Settings extends AttentionSettings {
  overlay: boolean;
  showTimeline: boolean;
  sessionMinutes: number;
  defaultGoalType: GoalType;
  defaultTarget: number;
  theme: ThemePref;
}

export const DEFAULT_SETTINGS: Settings = {
  ...DEFAULT_ATTENTION,
  overlay: true,
  showTimeline: true,
  sessionMinutes: 25,
  defaultGoalType: "pages",
  defaultTarget: 20,
  theme: "system",
};

export interface QuizResult {
  id: string;
  date: number;
  answers: (number | null)[];
  scores: Record<"visual" | "auditory" | "readwrite" | "practical" | "recall" | "spacing", number>;
}

const EMPTY_SESSIONS: SessionRecord[] = [];
const EMPTY_TASKS: StudyTask[] = [];
const EMPTY_STR: string[] = [];
const EMPTY_PROGRESS: Record<string, number> = {};
const EMPTY_QUIZ: QuizResult[] = [];

export const useSessions = () => useStore<SessionRecord[]>("sessions", EMPTY_SESSIONS);
export const useTasks = () => useStore<StudyTask[]>("tasks", EMPTY_TASKS);
export const useBookmarks = () => useStore<string[]>("bookmarks", EMPTY_STR);
export const useReadProgress = () => useStore<Record<string, number>>("readProgress", EMPTY_PROGRESS);
export const useQuizResults = () => useStore<QuizResult[]>("quiz", EMPTY_QUIZ);
const DEFAULT_APPS: AppEntry[] = [];
const EMPTY_TESTS: SelfTest[] = [];
export const useApps = () => useStore<AppEntry[]>("apps", DEFAULT_APPS);
export const useSelfTests = () => useStore<SelfTest[]>("selftests", EMPTY_TESTS);
export const useSavedTechniques = () => useStore<string[]>("techniques", EMPTY_STR);
export function useSettings() {
  const [s, set] = useStore<Settings>("settings", DEFAULT_SETTINGS);
  return [{ ...DEFAULT_SETTINGS, ...s }, set] as const;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function fmtDuration(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}h ${m.toString().padStart(2, "0")}m`;
  if (m) return `${m}m ${sec.toString().padStart(2, "0")}s`;
  return `${sec}s`;
}

export function fmtClock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export function sessionPercent(s: SessionRecord) {
  if (!s.cameraUsed || s.validMs < 10000) return null;
  return Math.round((s.attentiveMs / s.validMs) * 1000) / 10;
}

export function sessionBlinkRate(s: SessionRecord) {
  if (!s.cameraUsed || s.validMs < 30000) return null;
  return Math.round((s.blinks / (s.validMs / 60000)) * 10) / 10;
}
