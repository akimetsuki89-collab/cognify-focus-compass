import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, ExternalLink, Gamepad2, Info, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, EmptyState, MetricCard, PageHeader, SectionTitle } from "@/components/kit";
import { fmtDuration, uid, useApps, useSessions, type AppKind } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/apps")({
  head: () => pageMeta("App Log", "Label sites and apps as study or time-wasting, and see where your time away from Cognify went."),
  component: AppsPage,
});

export function normalizeUrl(u: string) {
  const t = u.trim();
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

function AppsPage() {
  const [apps, setApps] = useApps();
  const [sessions] = useSessions();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<AppKind>("study");

  const add = () => {
    if (!name.trim()) { toast.error("Give it a name, e.g. Khan Academy or YouTube."); return; }
    setApps((p) => [...p, { id: uid(), name: name.trim(), url: normalizeUrl(url), kind }]);
    setName(""); setUrl("");
  };

  const log = sessions.flatMap((s) => s.awayLog ?? []);
  const studyMs = log.filter((e) => e.kind === "study").reduce((a, e) => a + e.ms, 0);
  const wasteMs = log.filter((e) => e.kind === "distraction").reduce((a, e) => a + e.ms, 0);
  const unknownMs = log.filter((e) => e.kind === "unknown").reduce((a, e) => a + e.ms, 0);
  const byName = Object.entries(log.reduce<Record<string, { ms: number; kind: string }>>((acc, e) => {
    acc[e.name] = { ms: (acc[e.name]?.ms ?? 0) + e.ms, kind: e.kind };
    return acc;
  }, {})).sort((a, b) => b[1].ms - a[1].ms);

  const group = (k: AppKind) => apps.filter((a) => a.kind === k);

  return (
    <>
      <PageHeader eyebrow="Activity" title="App Log" subtitle="Decide which sites and apps are for studying and which are time-wasters." />
      <div className="mb-6 flex gap-3 rounded-xl border border-border bg-muted p-4 text-sm text-muted-foreground">
        <Info className="h-5 w-5 shrink-0 text-primary" />
        <div>For privacy, browsers don't let a website see your other tabs or apps. Instead, during a Focus Session, open your study sites from Cognify and they're logged automatically. When you come back from anywhere else, Cognify asks what you were using, with one tap.</div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Study time away" value={fmtDuration(studyMs)} icon={<BookOpen className="h-4 w-4" />} />
        <MetricCard label="Time-wasting" value={fmtDuration(wasteMs)} icon={<Gamepad2 className="h-4 w-4" />} />
        <MetricCard label="Unlabelled" value={fmtDuration(unknownMs)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="h-fit lg:col-span-2">
          <SectionTitle>Add a site or app</SectionTitle>
          <div className="space-y-3">
            <div><Label htmlFor="an">Name</Label><Input id="an" value={name} onChange={(e) => setName(e.target.value)} placeholder="Khan Academy" /></div>
            <div><Label htmlFor="au">Website (optional)</Label><Input id="au" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="khanacademy.org" /></div>
            <div className="grid grid-cols-2 gap-2">
              {(["study", "distraction"] as AppKind[]).map((k) => (
                <button key={k} onClick={() => setKind(k)} className={cn("rounded-lg border p-3 text-sm font-medium", kind === k ? "border-primary bg-secondary" : "border-border")}>
                  {k === "study" ? "For studying" : "Wastes time"}
                </button>
              ))}
            </div>
            <Button onClick={add} className="w-full"><Plus className="h-4 w-4" /> Add</Button>
          </div>
        </Card>
        <div className="space-y-6 lg:col-span-3">
          {!apps.length && <EmptyState icon={<BookOpen className="h-5 w-5" />} title="No apps yet" body="Add the sites you use for studying (e.g. Google Docs, Quizlet) and the ones that distract you (e.g. TikTok, YouTube)." />}
          {(["study", "distraction"] as AppKind[]).map((k) => group(k).length > 0 && (
            <Card key={k}>
              <SectionTitle>{k === "study" ? "Study apps" : "Time-wasters"}</SectionTitle>
              <ul className="divide-y divide-border">
                {group(k).map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                    <div className="min-w-0"><div className="font-medium">{a.name}</div>{a.url && <div className="truncate text-xs text-muted-foreground">{a.url}</div>}</div>
                    <div className="flex shrink-0 gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setApps((p) => p.map((x) => (x.id === a.id ? { ...x, kind: x.kind === "study" ? "distraction" : "study" } : x)))}>Move to {k === "study" ? "time-wasters" : "study"}</Button>
                      {a.url && <Button asChild size="sm" variant="ghost"><a href={a.url} target="_blank" rel="noreferrer" aria-label="Open"><ExternalLink className="h-4 w-4" /></a></Button>}
                      <Button size="sm" variant="ghost" onClick={() => setApps((p) => p.filter((x) => x.id !== a.id))} aria-label="Remove"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          <Card>
            <SectionTitle>Where your time away went</SectionTitle>
            {byName.length ? (
              <ul className="space-y-2 text-sm">
                {byName.map(([n, v]) => (
                  <li key={n} className="flex justify-between"><span>{n} <span className={cn("ml-1 text-xs", v.kind === "study" ? "text-primary" : v.kind === "distraction" ? "text-destructive" : "text-muted-foreground")}>{v.kind === "distraction" ? "time-waster" : v.kind}</span></span><span className="font-mono">{fmtDuration(v.ms)}</span></li>
                ))}
              </ul>
            ) : <p className="text-sm text-muted-foreground">Nothing logged yet. Leave Cognify during a session and label where you went when you return.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
