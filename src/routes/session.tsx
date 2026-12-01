import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Play, Pause, Square, Camera, CameraOff, Info, AlertTriangle, Loader2, RotateCcw, PictureInPicture2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AttentionTimeline, Card, MetricCard, PageHeader, ProgressRing, SectionTitle } from "@/components/kit";
import { useFocusSession } from "@/hooks/useFocusSession";
import { attentionPercent, blinkRatePerMin } from "@/lib/attention";
import { fmtClock, fmtDuration, useApps, useSessions, useSettings, useTasks, type AppEntry } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";
import { StudyAudioPlayer } from "@/components/StudyAudioPlayer";

export const Route = createFileRoute("/session")({
  validateSearch: (s: { taskId?: unknown }): { taskId?: string | undefined } => ({ taskId: typeof s.taskId === "string" ? s.taskId : undefined }),
  head: () => pageMeta("Focus Session", "Run a camera-based study session with on-device visual attention estimation."),
  component: SessionPage,
});

function SessionPage() {
  const { taskId } = Route.useSearch();
  const [settings, setSettings] = useSettings();
  const [, setSessions] = useSessions();
  const [tasks] = useTasks();
  const task = tasks.find((t) => t.id === taskId);
  const [goal, setGoal] = useState(task?.title ?? "");
  const [subject, setSubject] = useState(task?.subject ?? "");
  const [useCamera, setUseCamera] = useState(true);
  const fs = useFocusSession(settings, (r) => {
    setSessions((prev) => [...prev, r]);
    toast.success("Session saved", { description: `${fmtDuration(r.totalMs)} recorded.` });
  });
  const { live, phase, camera } = fs;
  const [apps] = useApps();
  const opened = useRef<AppEntry | null>(null);
  const studyApps = apps.filter((a) => a.kind === "study" && a.url);
  const active = phase === "running" || phase === "paused";
  const pct = attentionPercent(live.totals.attentiveMs, live.totals.validMs, settings.minValidSec * 1000);
  const blink = blinkRatePerMin(live.blinks, live.totals.validMs);

  const statusText = (() => {
    if (phase === "completed") return "Session completed";
    if (phase === "paused") return "Session paused";
    if (camera === "permission") return "Waiting for camera permission";
    if (camera === "loading-model") return "Loading face-tracking model";
    if (camera === "denied" || camera === "error") return "Tracking unavailable";
    if (phase === "running" && !useCamera) return "Timer only — camera off";
    if (phase === "running") return live.face === "detected" ? (live.cls === "unavailable" ? "Tracking unavailable" : "Face detected") : live.face === "none" ? "No face detected" : "Camera ready";
    return "Ready";
  })();
  const good = statusText === "Face detected" || statusText === "Camera ready";
  const warn = statusText === "No face detected" || statusText === "Tracking unavailable";

  return (
    <>
      <PageHeader eyebrow="Core feature" title="Focus Session" subtitle="On-device face tracking estimates visual attention. No video is stored or uploaded." />

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="space-y-4 xl:col-span-3">
          <div className="panel-surface relative aspect-[4/3] w-full overflow-hidden sm:aspect-video">
            <video ref={fs.videoRef} playsInline muted className={cn("absolute inset-0 h-full w-full -scale-x-100 object-cover", (!useCamera || camera === "off") && "invisible")} />
            <canvas ref={fs.canvasRef} className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-cover" />
            {(camera === "off" || !useCamera) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                {useCamera ? <Camera className="h-10 w-10 text-primary-glow" /> : <CameraOff className="h-10 w-10 text-panel-muted" />}
                <div className="font-display text-lg">{phase === "completed" ? "Session complete" : useCamera ? "Camera starts when you press Start" : "Timer-only session"}</div>
                <p className="max-w-sm text-sm text-panel-muted">{useCamera ? "Your browser will ask for permission. Frames are processed locally and immediately discarded." : "Study tools work without a camera; attention metrics will be unavailable."}</p>
              </div>
            )}
            {(camera === "permission" || camera === "loading-model") && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-panel/70 text-sm"><Loader2 className="h-5 w-5 animate-spin" /> {statusText}…</div>
            )}
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-panel/80 px-3 py-1.5 text-xs font-medium backdrop-blur">
              <span className={cn("h-2 w-2 rounded-full", good ? "bg-success animate-pulse" : warn ? "bg-warning" : "bg-panel-muted")} />
              {statusText}
            </div>
            <div className="absolute right-3 top-3 rounded-full bg-panel/80 px-3 py-1.5 font-mono text-sm backdrop-blur">{fmtClock(live.activeMs)}</div>
          </div>

          <Dialog open={!!fs.pendingAway} onOpenChange={(open) => { if (!open) { fs.logAway({ appId: null, name: "Skipped", kind: "unknown" }); opened.current = null; } }}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Were you studying or wasting time?</DialogTitle>
                <DialogDescription>You were away for {fmtDuration(fs.pendingAway?.ms ?? 0)}{opened.current ? ` after opening ${opened.current.name}` : ""}.</DialogDescription>
              </DialogHeader>
              <div className="mt-3 flex flex-wrap gap-2">
                {apps.map((a) => (
                  <Button key={a.id} size="sm" variant={a.kind === "study" ? "secondary" : "outline"} onClick={() => fs.logAway({ appId: a.id, name: a.name, kind: a.kind })}>{a.name}</Button>
                ))}
                <Button variant="secondary" onClick={() => { fs.logAway({ appId: null, name: "Studying", kind: "study" }); opened.current = null; }}>Studying</Button>
                <Button variant="outline" onClick={() => { fs.logAway({ appId: null, name: "Wasting time", kind: "distraction" }); opened.current = null; }}>Wasting time</Button>
                <Button size="sm" variant="ghost" onClick={() => fs.logAway({ appId: null, name: "Skipped", kind: "unknown" })}>Skip</Button>
              </div>
              {!apps.length && <p className="mt-2 text-xs text-muted-foreground">Tip: add your sites in <Link to="/apps" className="text-primary underline">App Log</Link> for one-tap labels.</p>}
            </DialogContent>
          </Dialog>

          {active && studyApps.length > 0 && (
            <Card>
              <SectionTitle>Open a study app</SectionTitle>
              <div className="flex flex-wrap gap-2">
                {studyApps.map((a) => (
                  <Button key={a.id} asChild size="sm" variant="outline"><a href={a.url} target="_blank" rel="noreferrer" onClick={() => { opened.current = a; }}>{a.name}</a></Button>
                ))}
              </div>
            </Card>
          )}

          {fs.error && (
            <div className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
              <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
              <div>{fs.error}</div>
            </div>
          )}

          <Card>
            {!active ? (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><Label htmlFor="goal">Study goal</Label><Input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. Physics chapter 4" /></div>
                  <div><Label htmlFor="subject">Subject</Label><Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Physics" /></div>
                </div>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 text-sm"><Switch checked={useCamera} onCheckedChange={setUseCamera} /> Use camera analysis</label>
                  <label className="flex items-center gap-2 text-sm"><Switch checked={settings.overlay} onCheckedChange={(v) => setSettings((s) => ({ ...s, overlay: v }))} /> Show landmark overlay</label>
                </div>
                {useCamera && <p className="flex items-center gap-2 text-xs text-muted-foreground"><PictureInPicture2 className="h-4 w-4" /> After you press Start, an "Open floating camera" button appears here so tracking continues in other tabs.</p>}
                <div className="flex flex-wrap gap-2">
                  <Button size="lg" className="bg-gradient-primary shadow-elegant" disabled={phase === "starting"} onClick={() => fs.start({ useCamera, goal, subject, taskId })}>
                    {phase === "starting" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} Start Session
                  </Button>
                  {phase === "completed" && fs.record && (
                    <Button asChild variant="outline" size="lg"><Link to="/sessions/$id" params={{ id: fs.record.id }}>View saved summary</Link></Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {phase === "running" ? (
                  <Button size="lg" variant="secondary" onClick={fs.pause}><Pause className="h-4 w-4" /> Pause Session</Button>
                ) : (
                  <Button size="lg" variant="secondary" onClick={fs.resume}><RotateCcw className="h-4 w-4" /> Resume Session</Button>
                )}
                <Button size="lg" variant="destructive" onClick={fs.end}><Square className="h-4 w-4" /> End Session</Button>
                {useCamera && <Button variant="outline" onClick={fs.openFloatingCamera} disabled={fs.floatingCamera}><PictureInPicture2 className="h-4 w-4" />{fs.floatingCamera ? "Floating camera open" : "Open floating camera"}</Button>}
                <label className="ml-auto flex items-center gap-2 text-sm"><Switch checked={settings.overlay} onCheckedChange={(v) => setSettings((s) => ({ ...s, overlay: v }))} /> Overlay</label>
              </div>
            )}
            {active && useCamera && <p className="mt-3 text-xs text-muted-foreground">{fs.floatingCamera ? "Camera and blink tracking continue while the floating camera stays visible. Minimized windows and browser suspension can interrupt tracking." : "Keep the floating camera visible while studying in another tab. Without it, your browser can pause camera and blink tracking."}</p>}
            {fs.backgroundError && <p role="alert" className="mt-2 text-sm text-destructive">{fs.backgroundError}</p>}
          </Card>

          <StudyAudioPlayer />

          {settings.showTimeline && (
            <Card>
              <SectionTitle hint={`Rolling ${settings.windowSec}s window`}>Live Attention Timeline</SectionTitle>
              {live.timeline.length ? <AttentionTimeline data={live.timeline} /> : <p className="py-8 text-center text-sm text-muted-foreground">{useCamera ? "The timeline fills in as valid observations arrive." : "Unavailable in timer-only mode."}</p>}
            </Card>
          )}
        </div>

        <div className="space-y-4 xl:col-span-2">
          <Card className="flex items-center gap-5">
            <ProgressRing value={useCamera ? pct : null} size={120} />
            <div>
              <div className="font-semibold">Estimated Visual Attention</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {!useCamera ? "Unavailable — camera off." : pct === null ? `Insufficient data (need ${settings.minValidSec}s of valid observation).` : `Window: ${live.windowScore === null ? "insufficient data" : live.windowScore + "%"}`}
              </p>
            </div>
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <MetricCard label="Attentive" value={useCamera ? fmtDuration(live.totals.attentiveMs) : "—"} />
            <MetricCard label="Valid observation" value={useCamera ? fmtDuration(live.totals.validMs) : "—"} />
            <MetricCard label="Blinks" value={useCamera ? live.blinks : "—"} sub={blink === null ? "Rate: insufficient data" : `${blink} /min`} />
            <MetricCard label="Screen-directed" value={useCamera && live.totals.validMs ? `${Math.round((live.totals.screenDirectedMs / live.totals.validMs) * 100)}%` : "—"} />
            <MetricCard label="No face" value={useCamera ? fmtDuration(live.totals.noFaceMs) : "—"} sub={`${live.totals.noFaceIntervals} interval(s)`} />
            <MetricCard label="Tab inactive" value={fmtDuration(live.hiddenMs)} sub={`${live.tabHiddenCount} time(s)`} />
            <MetricCard label="Paused" value={fmtDuration(live.pausedMs)} />
            <MetricCard label="Tracking unavailable" value={useCamera ? fmtDuration(live.totals.unavailableMs) : "—"} />
          </div>
          <Card>
            <SectionTitle>Live indicators</SectionTitle>
            <dl className="grid grid-cols-2 gap-2 font-mono text-sm">
              <dt className="text-muted-foreground">Head yaw</dt><dd>{live.yaw === null ? "Unavailable" : `${live.yaw.toFixed(0)}°`}</dd>
              <dt className="text-muted-foreground">Head pitch</dt><dd>{live.pitch === null ? "Unavailable" : `${live.pitch.toFixed(0)}°`}</dd>
              <dt className="text-muted-foreground">Iris offset</dt><dd>{live.gaze === null ? "Unavailable" : live.gaze.toFixed(2)}</dd>
              <dt className="text-muted-foreground">Eye aspect ratio</dt><dd>{live.ear === null ? "Unavailable" : live.ear.toFixed(2)}</dd>
              <dt className="text-muted-foreground">Frame class</dt><dd>{live.cls ?? "—"}</dd>
            </dl>
          </Card>
          <Card className="text-sm">
            <SectionTitle><span className="inline-flex items-center gap-2"><Info className="h-4 w-4 text-primary" /> How the estimate works</span></SectionTitle>
            <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
              <li>A frame is <b className="text-foreground">valid</b> when a face is found and head pose is computed.</li>
              <li>It's <b className="text-foreground">attentive</b> when head yaw ≤ {settings.yawThreshold}°, pitch ≤ {settings.pitchThreshold}°, iris offset ≤ {settings.gazeThreshold}, and eyes aren't closed longer than {settings.closedEyesMaxMs} ms.</li>
              <li>Score = attentive time ÷ observed time × 100. {settings.noFaceIsDistracted ? "Time with no face detected counts as not attentive and lowers the score." : "Missing-face time is excluded."} Away time labeled wasting time lowers focus; studying or skipped time is excluded. Paused time is excluded.</li>
              <li>Blinks use eye-aspect-ratio below {settings.earThreshold} for 50–500 ms. Blink rate is shown separately and does not affect the score.</li>
              <li>Tab inactivity only means this tab was hidden — Cognify cannot see other apps or tabs.</li>
              <li>This is an experimental estimate, not a validated measure of concentration. <Link to="/settings" className="text-primary underline">Adjust thresholds</Link>.</li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
