import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Play, Timer, Eye, Activity, Monitor, CircleDot, ScanFace, BookOpenCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AttentionTimeline, Bar, Card, EmptyState, MetricCard, PageHeader, ProgressRing, SectionTitle, SessionTable } from "@/components/kit";
import { fmtDuration, sessionBlinkRate, sessionPercent, useSessions, useTasks } from "@/lib/data";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/")({
  head: () => pageMeta("Focus Dashboard", "Your estimated visual attention, study time and goal progress at a glance."),
  component: Dashboard,
});

function Dashboard() {
  const [sessions] = useSessions();
  const [tasks] = useTasks();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const sorted = [...sessions].sort((a, b) => b.startedAt - a.startedAt);
  const last = sorted[0];
  const pct = last ? sessionPercent(last) : null;
  const blink = last ? sessionBlinkRate(last) : null;
  const greeting = now ? (now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening") : "Welcome";
  const activeTasks = tasks.filter((t) => !t.completedAt);

  return (
    <>
      <PageHeader
        eyebrow={now ? `${greeting} · ${now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}` : greeting}
        title="Focus Dashboard"
        subtitle="Real-time attention monitoring"
        action={
          <Button asChild size="lg" className="bg-gradient-primary shadow-elegant">
            <Link to="/session"><Play className="h-4 w-4" /> Start Session</Link>
          </Button>
        }
      />

      <section className="mb-5 grid items-center gap-5 overflow-hidden rounded-md bg-panel px-5 py-6 text-panel-foreground shadow-elegant sm:px-7 md:grid-cols-[auto_minmax(0,1fr)]">
        <ProgressRing value={pct} size={144} stroke={11} label="Focus estimate" tone="panel" />
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-panel-muted">
            <span aria-hidden="true" className="size-2 rotate-45 rounded-[2px] bg-chart-2" />
            {last ? "Latest session snapshot" : "Your focus snapshot"}
          </div>
          <h2 className="text-xl font-semibold">Estimated visual attention</h2>
          <p className="mt-2 max-w-2xl text-sm text-panel-muted">
            {last ? (pct === null ? (last.cameraUsed ? "Not enough valid observations in the last session." : "Last session was timer-only.") : "From your most recent session.") : "No sessions yet."} Not a measure of thoughts or comprehension.
          </p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Attentive Time" icon={<Eye className="h-4 w-4" />} value={last?.cameraUsed ? fmtDuration(last.attentiveMs) : "—"} sub="Time classified as visually attentive" muted={!last?.cameraUsed} />
        <MetricCard label="Total Session Time" icon={<Timer className="h-4 w-4" />} value={last ? fmtDuration(last.totalMs) : "—"} sub="Active time, paused time excluded" muted={!last} />
        <MetricCard label="Blink Rate" icon={<Activity className="h-4 w-4" />} value={blink === null ? "Insufficient data" : `${blink} /min`} sub="Needs ≥30 s of valid observation. Varies naturally between people." muted={blink === null} />
        <MetricCard
          label="Screen-Directed Attention"
          icon={<Monitor className="h-4 w-4" />}
          value={last?.cameraUsed && last.validMs >= 10000 ? `${Math.round((last.screenDirectedMs / last.validMs) * 100)}%` : "—"}
          sub="Head facing the screen. Looking ≠ mentally focused."
          muted={!last?.cameraUsed}
        />
        <MetricCard label="Session Status" icon={<CircleDot className="h-4 w-4" />} value={last ? "Completed" : "Ready"} sub={last ? `Last ended ${new Date(last.endedAt).toLocaleString()}` : "Start a session to begin"} />
        <MetricCard label="Sessions Saved" icon={<ScanFace className="h-4 w-4" />} value={sessions.length} sub="Stored locally in this browser" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle hint="Rolling window estimate, most recent session">Live Attention Timeline</SectionTitle>
          {last?.timeline.length ? (
            <AttentionTimeline data={last.timeline} />
          ) : (
            <EmptyState icon={<Activity className="h-5 w-5" />} title="No timeline yet" body="Run a camera session and your attention estimate over time will appear here." action={<Button asChild variant="outline"><Link to="/session">Open Focus Session</Link></Button>} />
          )}
        </Card>
        <Card>
          <SectionTitle>Session Summary</SectionTitle>
          {last ? (
            <dl className="space-y-2.5 text-sm">
              {[
                ["Total duration", fmtDuration(last.totalMs)],
                ["Est. attentive duration", last.cameraUsed ? fmtDuration(last.attentiveMs) : "—"],
                ["Est. attention", pct === null ? "Insufficient data" : `${pct}%`],
                ["Blink rate", blink === null ? "Insufficient data" : `${blink}/min`],
                ["Screen-directed time", last.cameraUsed ? fmtDuration(last.screenDirectedMs) : "—"],
                ["Tab became inactive", `${last.tabHiddenCount}×`],
                ["Missing-face intervals", last.cameraUsed ? `${last.noFaceIntervals}` : "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-border/60 pb-2 last:border-0">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-mono font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Your most recent session summary will appear here.</p>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle hint={<Link to="/progress" className="text-primary">View all</Link>}>Recent Sessions</SectionTitle>
          {sorted.length ? <SessionTable sessions={sorted.slice(0, 5)} /> : <p className="text-sm text-muted-foreground">No sessions saved yet.</p>}
        </Card>
        <Card>
          <SectionTitle hint={<Link to="/study" className="text-primary">Manage</Link>}>Study Progress</SectionTitle>
          {activeTasks.length ? (
            <ul className="space-y-4">
              {activeTasks.slice(0, 4).map((t) => (
                <li key={t.id}>
                  <div className="mb-1 flex justify-between text-sm"><span className="font-medium">{t.title}</span><span className="font-mono text-muted-foreground">{t.completed}/{t.target}</span></div>
                  <Bar value={(t.completed / t.target) * 100} />
                </li>
              ))}
              <li className="text-xs text-muted-foreground">{tasks.filter((t) => t.completedAt).length} task(s) completed</li>
            </ul>
          ) : (
            <EmptyState icon={<BookOpenCheck className="h-5 w-5" />} title="No active goals" body="Set a study goal like '20 pages of physics'." action={<Button asChild variant="outline"><Link to="/study">Create a goal</Link></Button>} />
          )}
        </Card>
      </div>
    </>
  );
}
