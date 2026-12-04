import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mic, MicOff, PhoneOff, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, PageHeader, SectionTitle } from "@/components/kit";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { readStore } from "@/lib/store";
import { sessionPercent, type SessionRecord, type StudyTask, type SelfTest } from "@/lib/data";
import { useLang, useT } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/assistant")({
  head: () => pageMeta("Voice Assistant", "Talk with an AI study tutor that quizzes you and answers questions about your focus stats."),
  component: AssistantPage,
});

/** Summarises the user's saved data so the assistant can answer questions about it. */
function appContext() {
  const sessions = readStore<SessionRecord[]>("sessions", []).slice(-15).map((s) => ({
    date: new Date(s.startedAt).toISOString().slice(0, 16), goal: s.goal, subject: s.subject,
    minutes: Math.round(s.totalMs / 60000), focusPercent: sessionPercent(s), blinks: s.blinks,
    tabAwayCount: s.tabHiddenCount, noFaceMinutes: Math.round(s.noFaceMs / 60000),
  }));
  const tasks = readStore<StudyTask[]>("tasks", []).map((t) => ({ title: t.title, subject: t.subject, progress: `${t.completed}/${t.target} ${t.unitLabel}`, done: !!t.completedAt }));
  const tests = readStore<SelfTest[]>("selftests", []).slice(-10).map((t) => ({ topic: t.topic, correct: t.correct, total: t.total }));
  return JSON.stringify({ today: new Date().toISOString().slice(0, 10), sessions, tasks, selfTests: tests });
}

type Line = { role: "you" | "assistant"; text: string };

function AssistantPage() {
  const [lang] = useLang();
  const t = useT();
  const [lines, setLines] = useState<Line[]>([]);
  const onEvent = (e: LiveEvent) => {
    const ev = e as { type: string; delta?: string };
    const role = ev.type === "session.input_transcript.delta" ? "you" : ev.type === "session.output_transcript.delta" ? "assistant" : null;
    const delta = ev.delta;
    if (!role || typeof delta !== "string" || !delta) return;
    setLines((prev) => {
      const last = prev[prev.length - 1];
      if (last?.role === role) return [...prev.slice(0, -1), { role, text: last.text + delta }];
      return [...prev.slice(-40), { role, text: delta }];
    });
  };
  const voice = useLiveVoice({ onEvent, getStartData: () => ({ context: appContext(), language: lang }) });
  const idle = voice.status === "idle" || voice.status === "closed";

  return (
    <>
      <PageHeader eyebrow={t("Core feature")} title={t("Voice Assistant")} subtitle={t("Talk to your study tutor. Ask about any topic, get quizzed out loud, or ask about your focus stats and tasks.")} />
      <p className="mb-4 text-sm text-muted-foreground">{t("Starting a call shares your microphone audio and recent focus sessions, tasks, and quiz results with Cognify's AI for that call.")}</p>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="flex flex-col items-center gap-5 py-10 text-center lg:col-span-2">
          <div className={`flex h-28 w-28 items-center justify-center rounded-full bg-gradient-primary shadow-elegant ${voice.status === "connected" ? "animate-pulse" : ""}`}>
            {voice.status === "connecting" ? <Loader2 className="h-10 w-10 animate-spin text-primary-foreground" /> : <Mic className="h-10 w-10 text-primary-foreground" />}
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {voice.status === "connected" ? t("Listening — just talk") : voice.status === "connecting" ? t("Connecting…") : voice.status === "stopping" ? t("Ending call…") : t("Press Start and allow your microphone")}
          </p>
          {voice.error && <p role="alert" className="text-sm text-destructive">{voice.error}</p>}
          <div className="flex flex-wrap justify-center gap-2">
            {idle ? (
              <Button size="lg" className="bg-gradient-primary shadow-elegant" onClick={() => { setLines([]); voice.start(); }}><Mic className="h-4 w-4" />{t("Start talking")}</Button>
            ) : (
              <>
                <Button variant="outline" disabled={voice.status !== "connected"} onClick={() => voice.setMuted(!voice.muted)}>{voice.muted ? <><MicOff className="h-4 w-4" />{t("Unmute")}</> : <><Mic className="h-4 w-4" />{t("Mute")}</>}</Button>
                <Button variant="destructive" disabled={voice.status === "stopping"} onClick={voice.stop}><PhoneOff className="h-4 w-4" /> {t("End call")}</Button>
              </>
            )}
            {voice.playbackBlocked && <Button variant="secondary" onClick={voice.resumePlayback}><Play className="h-4 w-4" /> {t("Play voice")}</Button>}
          </div>
          <audio ref={voice.audioRef} className="sr-only" />
          <p className="max-w-xs text-xs text-muted-foreground">{t('Try: "Quiz me on photosynthesis", "How focused was I this week?" or "Make me a study plan for 3 days".')}</p>
        </Card>
        <Card className="lg:col-span-3">
          <SectionTitle>{t("Conversation")}</SectionTitle>
          {lines.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">{t("What you and the assistant say will appear here.")}</p> : (
            <div className="max-h-[480px] space-y-3 overflow-y-auto">
              {lines.map((l, i) => (
                <div key={i} className={l.role === "you" ? "ms-10 rounded-xl bg-secondary p-3 text-sm" : "me-10 rounded-xl border border-border p-3 text-sm"}>
                  <div className="mb-1 text-xs font-semibold text-muted-foreground">{l.role === "you" ? t("You") : t("Assistant")}</div>{l.text}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
