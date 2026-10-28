import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Compass, Plus, RotateCcw, Info } from "lucide-react";
import { Bar as RBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Bar, Card, PageHeader, SectionTitle } from "@/components/kit";
import { DIMS, DIM_LABEL, DIM_TECHNIQUES, QUESTIONS, scoreAnswers, topPreferences, type Dim } from "@/lib/quiz";
import { getArticle } from "@/lib/articles";
import { uid, useQuizResults, useSavedTechniques, type QuizResult } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => pageMeta("Learning Profile", "A Learning Preferences Assessment to reflect on how you like to study and find techniques to try."),
  component: ProfilePage,
});

function ProfilePage() {
  const [results, setResults] = useQuizResults();
  const [mode, setMode] = useState<"intro" | "quiz" | "result">(results.length ? "result" : "intro");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUESTIONS.map(() => null));
  const [viewId, setViewId] = useState<string | null>(null);

  const startQuiz = () => { setAnswers(QUESTIONS.map(() => null)); setIdx(0); setMode("quiz"); };
  const submit = () => {
    const r: QuizResult = { id: uid(), date: Date.now(), answers, scores: scoreAnswers(answers) };
    setResults((p) => [...p, r]);
    setViewId(r.id);
    setMode("result");
  };

  if (mode === "intro")
    return (
      <>
        <PageHeader eyebrow="Learning Preferences Assessment" title="Discover How You Prefer to Learn" subtitle="Answer a few questions about how you like to study. Discover your preferences and explore techniques that may work well for you." />
        <Card className="max-w-2xl">
          <Compass className="h-10 w-10 text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">{QUESTIONS.length} questions · about 3 minutes. This is a reflection tool, not a diagnostic or scientifically validated learner-type test. Research does not support matching teaching to a single "learning style" — use your results as ideas to experiment with.</p>
          <Button size="lg" className="mt-5 bg-gradient-primary" onClick={startQuiz}>Start Assessment</Button>
        </Card>
      </>
    );

  if (mode === "quiz") {
    const q = QUESTIONS[idx]!;
    const last = idx === QUESTIONS.length - 1;
    return (
      <>
        <PageHeader eyebrow="Learning Preferences Assessment" title="Discover How You Prefer to Learn" />
        <Card className="max-w-2xl">
          <div className="mb-2 flex justify-between text-xs text-muted-foreground"><span>Question {idx + 1} of {QUESTIONS.length}</span><span>{Math.round(((idx + 1) / QUESTIONS.length) * 100)}%</span></div>
          <Bar value={((idx + 1) / QUESTIONS.length) * 100} />
          <h2 className="mt-6 text-xl font-semibold">{q.q}</h2>
          <div role="radiogroup" className="mt-4 space-y-2">
            {q.options.map((o, i) => (
              <button key={i} role="radio" aria-checked={answers[idx] === i} onClick={() => setAnswers((a) => a.map((v, j) => (j === idx ? i : v)))}
                className={cn("w-full rounded-xl border p-4 text-left text-sm transition-colors", answers[idx] === i ? "border-primary bg-secondary font-medium" : "border-border hover:bg-muted")}>
                {o.label}
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <Button variant="outline" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><ArrowLeft className="h-4 w-4" /> Back</Button>
            {last ? (
              <Button className="bg-gradient-primary" disabled={answers.some((a) => a === null)} onClick={submit}>See my profile</Button>
            ) : (
              <Button disabled={answers[idx] === null} onClick={() => setIdx(idx + 1)}>Next <ArrowRight className="h-4 w-4" /></Button>
            )}
          </div>
        </Card>
      </>
    );
  }

  const current = results.find((r) => r.id === viewId) ?? results[results.length - 1];
  if (!current) return null;
  return <Results result={current} history={results} onRetake={startQuiz} onSelect={setViewId} />;
}

function Results({ result, history, onRetake, onSelect }: { result: QuizResult; history: QuizResult[]; onRetake: () => void; onSelect: (id: string) => void }) {
  const [saved, setSaved] = useSavedTechniques();
  const { top, mixed } = topPreferences(result.scores);
  const data = DIMS.map((d) => ({ name: DIM_LABEL[d], score: result.scores[d] }));
  const names = top.map((d) => DIM_LABEL[d].toLowerCase());
  const prev = history.length > 1 ? history[history.indexOf(result) - 1] : undefined;
  const articles = [...new Set(top.flatMap((d) => DIM_TECHNIQUES[d].articles).concat(result.scores.recall < 50 ? ["active-recall"] : [], result.scores.spacing < 50 ? ["spaced-repetition"] : []))];
  const toggle = (m: string) => setSaved((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m]));

  return (
    <>
      <PageHeader eyebrow="Learning Preferences Assessment" title="Your Learning Preferences" subtitle={`Taken ${new Date(result.date).toLocaleDateString()}`} action={<Button variant="outline" onClick={onRetake}><RotateCcw className="h-4 w-4" /> Retake assessment</Button>} />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">{mixed ? "Mixed profile" : "Strongest reported preference"}</div>
          <p className="mt-2 text-lg">
            Your answers suggest you enjoy <b>{names.join(" and ")}</b> activities. {mixed ? "Several preferences scored similarly, so combining approaches may suit you." : ""} Try pairing this with active recall and practice questions to test your understanding.
          </p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ left: -20 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" fontSize={11} stroke="var(--muted-foreground)" interval={0} tickFormatter={(v: string) => v.split(" ")[0] ?? v} />
                <YAxis domain={[0, 100]} fontSize={11} stroke="var(--muted-foreground)" />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} formatter={(v) => `${v}%`} />
                <RBar dataKey="score" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <SectionTitle>Score breakdown</SectionTitle>
          <ul className="space-y-3 text-sm">
            {DIMS.map((d) => (
              <li key={d}><div className="mb-1 flex justify-between"><span>{DIM_LABEL[d]}</span><span className="font-mono">{result.scores[d]}%{prev && <span className="ml-1 text-xs text-muted-foreground">({result.scores[d] - prev.scores[d] >= 0 ? "+" : ""}{result.scores[d] - prev.scores[d]})</span>}</span></div><Bar value={result.scores[d]} /></li>
            ))}
            <li className="pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Study habits</li>
            <li><div className="mb-1 flex justify-between"><span>Self-testing (recall)</span><span className="font-mono">{result.scores.recall}%</span></div><Bar value={result.scores.recall} /></li>
            <li><div className="mb-1 flex justify-between"><span>Revisiting material (spacing)</span><span className="font-mono">{result.scores.spacing}%</span></div><Bar value={result.scores.spacing} /></li>
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Score = points earned ÷ max points for that dimension. Within 10 points = mixed profile.</p>
        </Card>
      </div>

      <SectionTitle><span className="mt-8 block">Techniques to experiment with</span></SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {top.map((d: Dim) => {
          const t = DIM_TECHNIQUES[d];
          return (
            <Card key={d}>
              <div className="font-semibold">{DIM_LABEL[d]}</div>
              <ul className="mt-3 space-y-2">
                {t.methods.map((m) => (
                  <li key={m} className="flex items-start justify-between gap-2 text-sm">
                    <span>{m}</span>
                    <button onClick={() => toggle(m)} aria-label="Bookmark technique" className="text-primary">{saved.includes(m) ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}</button>
                  </li>
                ))}
              </ul>
              <Button asChild size="sm" className="mt-4" onClick={() => toast.success("Prefilled on the Study page")}>
                <Link to="/study" search={{ title: t.task.title, notes: t.task.notes, goalType: "custom", target: 3 }}><Plus className="h-4 w-4" /> Create study task</Link>
              </Button>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <SectionTitle>Recommended articles</SectionTitle>
          <ul className="space-y-2">{articles.map((s) => { const a = getArticle(s); return a ? <li key={s}><Link to="/articles/$slug" params={{ slug: s }} className="text-sm font-medium text-primary hover:underline">{a.title}</Link></li> : null; })}</ul>
        </Card>
        <Card>
          <SectionTitle>Your 2-week improvement plan</SectionTitle>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            <li>Week 1: try one technique above in 3 sessions.</li>
            {result.scores.recall < 50 && <li>Close your notes and self-test at the end of each session.</li>}
            {result.scores.spacing < 50 && <li>Schedule reviews 1, 3 and 7 days after learning.</li>}
            <li>Week 2: try a technique outside your preference — mixing methods helps.</li>
            <li>Compare your Progress page and how well you recall material.</li>
          </ol>
        </Card>
        <Card>
          <SectionTitle>History</SectionTitle>
          <ul className="space-y-1 text-sm">
            {[...history].reverse().map((h) => (
              <li key={h.id}><button onClick={() => onSelect(h.id)} className={cn("w-full rounded px-2 py-1 text-left hover:bg-secondary", h.id === result.id && "bg-secondary font-medium")}>{new Date(h.date).toLocaleString()} · {DIM_LABEL[topPreferences(h.scores).sorted[0]!]}</button></li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="mt-6 flex gap-3 rounded-xl border border-border bg-muted p-4 text-xs text-muted-foreground">
        <Info className="h-4 w-4 shrink-0" /> Preferences don't necessarily determine which teaching method produces the best learning. Strategies like active recall, spaced repetition, practice questions and explaining in your own words help most learners.
      </div>
    </>
  );
}
