import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AttentionTimeline, Card, PageHeader, ProgressRing, SectionTitle } from "@/components/kit";
import { fmtDuration, sessionBlinkRate, sessionPercent, useSessions } from "@/lib/data";
import { pageMeta } from "@/lib/meta";

export const Route = createFileRoute("/sessions/$id")({
  head: () => pageMeta("Session Details", "Detailed summary of a saved study session."),
  component: SessionDetail,
});

function SessionDetail() {
  const { id } = Route.useParams();
  const [sessions, setSessions] = useSessions();
  const navigate = useNavigate();
  const s = sessions.find((x) => x.id === id);
  if (!s)
    return (
      <Card className="text-center">
        <p>This session wasn't found. It may have been deleted.</p>
        <Button asChild variant="outline" className="mt-4"><Link to="/progress">Back to Progress</Link></Button>
      </Card>
    );
  const pct = sessionPercent(s);
  const blink = sessionBlinkRate(s);
  const rows: [string, string][] = [
    ["Started", new Date(s.startedAt).toLocaleString()],
    ["Ended", new Date(s.endedAt).toLocaleString()],
    ["Active duration", fmtDuration(s.totalMs)],
    ["Paused", fmtDuration(s.pausedMs)],
    ["Valid observation", s.cameraUsed ? fmtDuration(s.validMs) : "—"],
    ["Est. attentive", s.cameraUsed ? fmtDuration(s.attentiveMs) : "—"],
    ["Screen-directed", s.cameraUsed ? fmtDuration(s.screenDirectedMs) : "—"],
    ["No face detected", s.cameraUsed ? `${fmtDuration(s.noFaceMs)} (${s.noFaceIntervals} intervals)` : "—"],
    ["Tracking unavailable", s.cameraUsed ? fmtDuration(s.unavailableMs) : "—"],
    ["Tab inactive", `${fmtDuration(s.hiddenMs)} (${s.tabHiddenCount}×)`],
    ["Blinks", s.cameraUsed ? `${s.blinks}${s.avgBlinkMs ? ` · avg ${s.avgBlinkMs} ms` : ""}` : "—"],
    ["Blink rate", blink === null ? "Insufficient data" : `${blink}/min`],
  ];
  return (
    <>
      <Link to="/progress" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Progress</Link>
      <PageHeader
        title={s.goal || "Untitled session"}
        subtitle={s.subject || (s.cameraUsed ? "Camera session" : "Timer-only session")}
        action={<Button variant="outline" onClick={() => { setSessions((p) => p.filter((x) => x.id !== id)); navigate({ to: "/progress" }); }}><Trash2 className="h-4 w-4" /> Delete</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center gap-3 text-center">
          <ProgressRing value={pct} size={150} label="Est. attention" />
          <p className="text-xs text-muted-foreground">{pct === null ? (s.cameraUsed ? "Fewer than 10 s of valid observation." : "Camera was off.") : "Attentive ÷ valid observation time."}</p>
        </Card>
        <Card className="lg:col-span-2">
          <SectionTitle>Breakdown</SectionTitle>
          <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            {rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-2 border-b border-border/60 pb-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-mono">{v}</dd></div>))}
          </dl>
        </Card>
      </div>
      {s.timeline.length > 0 && <Card className="mt-6"><SectionTitle>Attention timeline</SectionTitle><AttentionTimeline data={s.timeline} /></Card>}
    </>
  );
}
