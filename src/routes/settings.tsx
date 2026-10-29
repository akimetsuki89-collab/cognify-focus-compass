import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, PageHeader, SectionTitle } from "@/components/kit";
import { DEFAULT_SETTINGS, useSessions, useSettings, type GoalType, type Settings, type ThemePref } from "@/lib/data";
import { clearAllStore } from "@/lib/store";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => pageMeta("Settings", "Camera, privacy, attention thresholds, study defaults and appearance."),
  component: SettingsPage,
});

function SliderRow({ label, k, min, max, step, unit, s, set }: { label: string; k: keyof Settings; min: number; max: number; step: number; unit: string; s: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm"><span>{label}</span><span className="font-mono">{String(s[k])}{unit}</span></div>
      <Slider min={min} max={max} step={step} value={[s[k] as number]} onValueChange={([v]) => set({ [k]: v } as Partial<Settings>)} />
    </div>
  );
}

function SettingsPage() {
  const [s, setS] = useSettings();
  const [, setSessions] = useSessions();
  const set = (p: Partial<Settings>) => setS((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...p }));
  const [perm, setPerm] = useState<string>("unknown");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const vid = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    navigator.permissions?.query({ name: "camera" as PermissionName }).then((p) => { setPerm(p.state); p.onchange = () => setPerm(p.state); }).catch(() => setPerm("unsupported"));
  }, []);
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);

  const startCam = async () => {
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(st);
      if (vid.current) { vid.current.srcObject = st; vid.current.play().catch(() => {}); }
      setPerm("granted");
    } catch { toast.error("Camera access was not granted."); setPerm("denied"); }
  };
  const stopCam = () => { stream?.getTracks().forEach((t) => t.stop()); setStream(null); };

  return (
    <>
      <PageHeader eyebrow="Preferences" title="Settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Camera and Privacy</span></SectionTitle>
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between"><span>Camera permission</span><span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs">{perm}</span></div>
            <div className="panel-surface relative aspect-video overflow-hidden">
              <video ref={vid} muted playsInline className={cn("h-full w-full -scale-x-100 object-cover", !stream && "hidden")} />
              {!stream && <div className="flex h-full items-center justify-center text-panel-muted"><CameraOff className="h-8 w-8" /></div>}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={startCam} disabled={!!stream}><Camera className="h-4 w-4" /> Test camera</Button>
              <Button variant="outline" onClick={stopCam} disabled={!stream}><CameraOff className="h-4 w-4" /> Stop camera</Button>
            </div>
            <label className="flex items-center justify-between"><span>Show facial landmark overlay</span><Switch checked={s.overlay} onCheckedChange={(v) => set({ overlay: v })} /></label>
            <div className="rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
              <b className="text-foreground">Processed locally:</b> video frames are analysed in your browser by MediaPipe and discarded immediately. No video or images are stored or uploaded.<br />
              <b className="text-foreground">Saved (this browser only):</b> session summaries (durations, counts, attention timeline), study tasks, bookmarks, reading progress, assessment answers and settings.
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => { if (confirm("Delete all saved sessions?")) { setSessions([]); toast.success("Session history deleted"); } }}><Trash2 className="h-4 w-4" /> Delete session history</Button>
              <Button variant="destructive" onClick={() => { if (confirm("Clear ALL Cognify data from this browser?")) { clearAllStore(); toast.success("All local data cleared"); } }}><Trash2 className="h-4 w-4" /> Clear all data</Button>
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle>Attention Settings</SectionTitle>
          <div className="space-y-5">
            <SliderRow label="Head yaw threshold" k="yawThreshold" min={5} max={60} step={1} unit="°" s={s} set={set} />
            <SliderRow label="Head pitch threshold" k="pitchThreshold" min={5} max={60} step={1} unit="°" s={s} set={set} />
            <SliderRow label="Iris offset threshold" k="gazeThreshold" min={0.05} max={0.5} step={0.01} unit="" s={s} set={set} />
            <SliderRow label="Blink EAR threshold" k="earThreshold" min={0.1} max={0.35} step={0.01} unit="" s={s} set={set} />
            <SliderRow label="Eyes-closed limit" k="closedEyesMaxMs" min={300} max={5000} step={100} unit=" ms" s={s} set={set} />
            <SliderRow label="Observation window" k="windowSec" min={10} max={120} step={5} unit=" s" s={s} set={set} />
            <SliderRow label="Minimum valid data" k="minValidSec" min={3} max={60} step={1} unit=" s" s={s} set={set} />
            <label className="flex items-center justify-between text-sm"><span>No face detected lowers focus</span><Switch checked={s.noFaceIsDistracted} onCheckedChange={(v) => set({ noFaceIsDistracted: v })} /></label>
            <label className="flex items-center justify-between text-sm"><span>Show live timeline chart</span><Switch checked={s.showTimeline} onCheckedChange={(v) => set({ showTimeline: v })} /></label>
            <Button variant="ghost" size="sm" onClick={() => setS(DEFAULT_SETTINGS)}>Reset to defaults</Button>
          </div>
        </Card>

        <Card>
          <SectionTitle>Study Preferences</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><Label>Session length (min)</Label><Input type="number" min={1} value={s.sessionMinutes} onChange={(e) => set({ sessionMinutes: Number(e.target.value) })} /></div>
            <div><Label>Default task type</Label>
              <Select value={s.defaultGoalType} onValueChange={(v) => set({ defaultGoalType: v as GoalType })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pages">Pages</SelectItem><SelectItem value="questions">Questions</SelectItem><SelectItem value="lessons">Lessons</SelectItem><SelectItem value="custom">Custom</SelectItem></SelectContent></Select>
            </div>
            <div><Label>Default goal</Label><Input type="number" min={1} value={s.defaultTarget} onChange={(e) => set({ defaultTarget: Number(e.target.value) })} /></div>
          </div>
        </Card>

        <Card>
          <SectionTitle>Appearance</SectionTitle>
          <div className="flex gap-2">
            {(["light", "dark", "system"] as ThemePref[]).map((t) => (
              <Button key={t} variant={s.theme === t ? "default" : "outline"} onClick={() => set({ theme: t })} className="capitalize">{t === "system" ? "Follow system" : t}</Button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2 text-sm">
          <SectionTitle>About the science</SectionTitle>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>Cognify is a student research prototype, not a medical or psychological diagnostic system.</li>
            <li>It estimates visual attention from observable indicators; looking at the screen does not prove mental concentration.</li>
            <li>Blink patterns vary naturally between people. Camera position, lighting, glasses and head movement affect detection.</li>
            <li>The score is experimental and not validated as a measure of learning efficiency; controlled testing is needed.</li>
            <li>Cognify never infers intelligence, motivation, honesty, mental health or academic ability.</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
