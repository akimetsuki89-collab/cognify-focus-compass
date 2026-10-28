import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { LineChart as LineIcon } from "lucide-react";
import { Bar as RBar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, EmptyState, MetricCard, PageHeader, SectionTitle, SessionTable } from "@/components/kit";
import { fmtDuration, sessionPercent, useSessions, useTasks } from "@/lib/data";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/progress")({
  head: () => pageMeta("Progress", "Long-term study time, attention estimates and goal completion from your saved sessions."),
  component: ProgressPage,
});

const tip = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 };

function ProgressPage() {
  const [sessions, setSessions] = useSessions();
  const [tasks] = useTasks();
  const [range, setRange] = useState("all");
  const [subject, setSubject] = useState("all");
  const subjects = [...new Set(sessions.map((s) => s.subject).filter(Boolean))];

  const filtered = useMemo(() => {
    const days = range === "all" ? Infinity : Number(range);
    const cutoff = Date.now() - days * 86400000;
    return sessions.filter((s) => s.startedAt >= cutoff && (subject === "all" || s.subject === subject)).sort((a, b) => b.startedAt - a.startedAt);
  }, [sessions, range, subject]);

  const totalMs = filtered.reduce((a, s) => a + s.totalMs, 0);
  const cam = filtered.filter((s) => sessionPercent(s) !== null);
  const attMs = cam.reduce((a, s) => a + s.attentiveMs, 0);
  const validMs = cam.reduce((a, s) => a + s.validMs, 0);
  const avg = cam.length ? Math.round((attMs / validMs) * 1000) / 10 : null;
  const done = tasks.filter((t) => t.completedAt).length;
  const pages = tasks.filter((t) => t.goalType === "pages").reduce((a, t) => a + t.completed, 0);

  const weekly = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    const end = d.getTime() + 86400000;
    const mins = filtered.filter((s) => s.startedAt >= d.getTime() && s.startedAt < end).reduce((a, s) => a + s.totalMs, 0) / 60000;
    return { day: d.toLocaleDateString(undefined, { weekday: "short" }), minutes: Math.round(mins * 10) / 10 };
  });
  const trend = [...cam].reverse().map((s, i) => ({ n: i + 1, pct: sessionPercent(s), date: new Date(s.startedAt).toLocaleDateString() }));

  return (
    <>
      <PageHeader eyebrow="Long-term" title="Progress" subtitle="Built only from your saved sessions and tasks." action={
        <div className="flex gap-2">
          <Select value={range} onValueChange={setRange}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="7">Last 7 days</SelectItem><SelectItem value="30">Last 30 days</SelectItem><SelectItem value="all">All time</SelectItem></SelectContent></Select>
          <Select value={subject} onValueChange={setSubject}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All subjects</SelectItem>{subjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
        </div>
      } />
      {!sessions.length ? (
        <EmptyState icon={<LineIcon className="h-5 w-5" />} title="No sessions yet" body="Complete a focus session and your history and charts will appear here." action={<Button asChild><Link to="/session">Start a session</Link></Button>} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <MetricCard label="Total study time" value={fmtDuration(totalMs)} />
            <MetricCard label="Est. attentive time" value={cam.length ? fmtDuration(attMs) : "—"} />
            <MetricCard label="Avg. est. attention" value={avg === null ? "Insufficient data" : `${avg}%`} muted={avg === null} sub="Weighted by valid observation time" />
            <MetricCard label="Sessions completed" value={filtered.length} />
            <MetricCard label="Tasks completed" value={done} />
            <MetricCard label="Pages completed" value={pages} />
            <MetricCard label="Goal completion rate" value={tasks.length ? `${Math.round((done / tasks.length) * 100)}%` : "—"} />
            <MetricCard label="Tab inactive events" value={filtered.reduce((a, s) => a + s.tabHiddenCount, 0)} />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <SectionTitle hint="minutes per day">Weekly activity</SectionTitle>
              <div className="h-56"><ResponsiveContainer><BarChart data={weekly} margin={{ left: -20 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="day" fontSize={11} stroke="var(--muted-foreground)" /><YAxis fontSize={11} stroke="var(--muted-foreground)" /><Tooltip contentStyle={tip} /><RBar dataKey="minutes" fill="var(--chart-1)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
            </Card>
            <Card>
              <SectionTitle hint="camera sessions only">Attention estimates across sessions</SectionTitle>
              {trend.length >= 2 ? (
                <div className="h-56"><ResponsiveContainer><LineChart data={trend} margin={{ left: -20 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="n" fontSize={11} stroke="var(--muted-foreground)" /><YAxis domain={[0, 100]} fontSize={11} stroke="var(--muted-foreground)" /><Tooltip contentStyle={tip} labelFormatter={(n) => `Session ${n}`} /><Line dataKey="pct" stroke="var(--chart-1)" strokeWidth={2} dot /></LineChart></ResponsiveContainer></div>
              ) : <p className="py-16 text-center text-sm text-muted-foreground">Needs at least two camera sessions with enough valid data.</p>}
              <p className="mt-2 text-xs text-muted-foreground">A higher estimate doesn't necessarily mean better learning outcomes.</p>
            </Card>
          </div>
          <Card className="mt-6">
            <SectionTitle>Session history</SectionTitle>
            {filtered.length ? <SessionTable sessions={filtered} onDelete={(id) => setSessions((p) => p.filter((s) => s.id !== id))} /> : <p className="text-sm text-muted-foreground">No sessions match these filters.</p>}
          </Card>
        </>
      )}
    </>
  );
}
