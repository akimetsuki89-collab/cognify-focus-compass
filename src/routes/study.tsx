import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Minus, Check, Trash2, Play, BookOpenCheck, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bar, Card, EmptyState, PageHeader, SectionTitle } from "@/components/kit";
import { uid, useSettings, useTasks, type GoalType, type StudyTask } from "@/lib/data";
import { pageMeta } from "@/lib/meta";

const UNIT: Record<GoalType, string> = { pages: "pages", questions: "questions", lessons: "lessons", custom: "tasks" };

export const Route = createFileRoute("/study")({
  validateSearch: (s: { title?: unknown; notes?: unknown; goalType?: unknown; target?: unknown }): { title?: string | undefined; notes?: string | undefined; goalType?: GoalType | undefined; target?: number | undefined } => ({
    title: typeof s.title === "string" ? s.title : undefined,
    notes: typeof s.notes === "string" ? s.notes : undefined,
    goalType: (["pages", "questions", "lessons", "custom"] as const).includes(s.goalType as GoalType) ? (s.goalType as GoalType) : undefined,
    target: typeof s.target === "number" ? s.target : undefined,
  }),
  head: () => pageMeta("Study Workspace", "Set study goals and track pages, questions or lessons completed."),
  component: StudyPage,
});

export function clampCompleted(n: number, target: number) {
  return Math.max(0, Math.min(target, Math.round(n)));
}

function StudyPage() {
  const search = Route.useSearch();
  const [settings] = useSettings();
  const [tasks, setTasks] = useTasks();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: search.title ?? "",
    subject: "",
    notes: search.notes ?? "",
    plannedMinutes: settings.sessionMinutes,
    goalType: search.goalType ?? settings.defaultGoalType,
    customLabel: "",
    target: search.target ?? settings.defaultTarget,
  });

  const create = (andStart: boolean) => {
    if (!form.title.trim()) { toast.error("Give your task a title."); return; }
    if (form.target < 1) { toast.error("Target must be at least 1."); return; }
    const t: StudyTask = {
      id: uid(),
      title: form.title.trim(),
      subject: form.subject.trim(),
      notes: form.notes.trim(),
      plannedMinutes: form.plannedMinutes,
      goalType: form.goalType,
      unitLabel: form.goalType === "custom" && form.customLabel.trim() ? form.customLabel.trim() : UNIT[form.goalType],
      target: Math.round(form.target),
      completed: 0,
      createdAt: Date.now(),
    };
    setTasks((p) => [t, ...p]);
    setForm((f) => ({ ...f, title: "", notes: "" }));
    toast.success("Study task created");
    if (andStart) navigate({ to: "/session", search: { taskId: t.id } });
  };

  const update = (id: string, completed: number) =>
    setTasks((p) =>
      p.map((t) => {
        if (t.id !== id) return t;
        const c = clampCompleted(completed, t.target);
        return { ...t, completed: c, completedAt: c >= t.target ? (t.completedAt ?? Date.now()) : undefined };
      }),
    );

  const active = tasks.filter((t) => !t.completedAt);
  const done = tasks.filter((t) => t.completedAt);

  return (
    <>
      <PageHeader eyebrow="Workspace" title="Study" subtitle="Define goals and track what you complete. Task progress is self-reported and separate from attention estimates." />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2 h-fit">
          <SectionTitle>New study task</SectionTitle>
          <div className="space-y-3">
            <div><Label htmlFor="t">Study task title</Label><Input id="t" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Study physics" /></div>
            <div><Label htmlFor="s">Subject</Label><Input id="s" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Physics" /></div>
            <div><Label htmlFor="n">Notes (optional)</Label><Textarea id="n" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Goal type</Label>
                <Select value={form.goalType} onValueChange={(v) => setForm({ ...form, goalType: v as GoalType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pages">Pages</SelectItem>
                    <SelectItem value="questions">Questions</SelectItem>
                    <SelectItem value="lessons">Lessons</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label htmlFor="tg">Target</Label><Input id="tg" type="number" min={1} value={form.target} onChange={(e) => setForm({ ...form, target: Number(e.target.value) })} /></div>
            </div>
            {form.goalType === "custom" && <div><Label htmlFor="cl">Unit name</Label><Input id="cl" value={form.customLabel} onChange={(e) => setForm({ ...form, customLabel: e.target.value })} placeholder="e.g. flashcard decks" /></div>}
            <div><Label htmlFor="pm">Planned duration (minutes)</Label><Input id="pm" type="number" min={1} value={form.plannedMinutes} onChange={(e) => setForm({ ...form, plannedMinutes: Number(e.target.value) })} /></div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={() => create(true)} className="bg-gradient-primary"><Play className="h-4 w-4" /> Start Study Session</Button>
              <Button variant="outline" onClick={() => create(false)}><Plus className="h-4 w-4" /> Save task</Button>
            </div>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-3">
          <SectionTitle hint={`${active.length} active · ${done.length} completed`}>Your tasks</SectionTitle>
          {!tasks.length && <EmptyState icon={<BookOpenCheck className="h-5 w-5" />} title="No tasks yet" body="Create your first study goal, e.g. 'Study physics — 20 pages'. Need ideas? Browse techniques in Articles." action={<Button asChild variant="outline"><Link to="/articles">Browse articles</Link></Button>} />}
          {[...active, ...done].map((t) => {
            const pct = Math.round((t.completed / t.target) * 100);
            return (
              <Card key={t.id} className={t.completedAt ? "opacity-80" : ""}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-semibold">{t.completedAt && <Check className="h-4 w-4 text-success" />}{t.title}</div>
                    <div className="text-xs text-muted-foreground">{[t.subject, `${t.plannedMinutes} min planned`].filter(Boolean).join(" · ")}</div>
                    {t.notes && <p className="mt-1 text-sm text-muted-foreground">{t.notes}</p>}
                  </div>
                  <div className="flex gap-1">
                    <Button asChild size="sm" variant="ghost"><Link to="/self-test" search={{ topic: t.subject ? `${t.subject}: ${t.title}` : t.title }}>Test me</Link></Button>
                    <Button asChild size="sm" variant="ghost"><Link to="/session" search={{ taskId: t.id }}><Play className="h-4 w-4" /></Link></Button>
                    <Button size="sm" variant="ghost" onClick={() => setTasks((p) => p.filter((x) => x.id !== t.id))} aria-label="Delete task"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
                  {[["Completed", t.completed], ["Target", t.target], ["Remaining", t.target - t.completed], ["Progress", `${pct}%`]].map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-secondary p-2"><div className="font-mono text-base font-semibold text-foreground">{v}</div><div className="text-muted-foreground">{k}</div></div>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-3"><Bar value={pct} /><span className="whitespace-nowrap font-mono text-xs">{t.completed}/{t.target} {t.unitLabel}</span></div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button size="sm" onClick={() => update(t.id, t.completed + 1)} disabled={t.completed >= t.target}><Plus className="h-4 w-4" /> Mark {t.unitLabel === "pages" ? "Page" : "One"} Completed</Button>
                  <Button size="sm" variant="outline" onClick={() => update(t.id, t.completed - 1)} disabled={t.completed <= 0} aria-label="Undo one"><Minus className="h-4 w-4" /></Button>
                  <Input type="number" className="h-8 w-20" min={0} max={t.target} value={t.completed} onChange={(e) => update(t.id, Number(e.target.value))} aria-label="Set completed count" />
                  <Button size="sm" variant="ghost" onClick={() => update(t.id, 0)}><RotateCcw className="h-4 w-4" /> Reset</Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
