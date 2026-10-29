import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bar, Card, PageHeader, SectionTitle } from "@/components/kit";
import { generateTopicQuiz, type GenQuestion } from "@/lib/quizgen.functions";
import { uid, useSelfTests } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/self-test")({
  validateSearch: (s: { topic?: unknown }): { topic?: string | undefined } => ({ topic: typeof s.topic === "string" ? s.topic : undefined }),
  head: () => pageMeta("Self-Test", "Type any topic and get AI-written practice questions to test what you studied."),
  component: SelfTestPage,
});

type Level = "easy" | "medium" | "hard";

function SelfTestPage() {
  const { topic: initial } = Route.useSearch();
  const gen = useServerFn(generateTopicQuiz);
  const [tests, setTests] = useSelfTests();
  const [topic, setTopic] = useState(initial ?? "");
  const [count, setCount] = useState(5);
  const [level, setLevel] = useState<Level>("medium");
  const [loading, setLoading] = useState(false);
  const [qs, setQs] = useState<GenQuestion[] | null>(null);
  const [picked, setPicked] = useState<(number | null)[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [quizTopic, setQuizTopic] = useState("");

  const create = async () => {
    if (topic.trim().length < 2) { toast.error("Type a topic first."); return; }
    setLoading(true);
    try {
      const r = await gen({ data: { topic: topic.trim(), count, level } });
      if (r.error || !r.questions.length) { toast.error(r.error ?? "No questions returned."); return; }
      setQs(r.questions); setPicked(r.questions.map(() => null)); setSubmitted(false); setQuizTopic(topic.trim());
    } catch {
      toast.error("Couldn't reach the question generator. Try again.");
    } finally { setLoading(false); }
  };

  const correct = qs ? qs.filter((q, i) => picked[i] === q.answer).length : 0;
  const submit = () => {
    if (!qs) return;
    setSubmitted(true);
    setTests((p) => [...p, { id: uid(), date: Date.now(), topic: quizTopic, total: qs.length, correct }]);
  };

  return (
    <>
      <PageHeader eyebrow="Active recall" title="Self-Test" subtitle="Say what you studied and get questions to check what you remember." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="space-y-3">
              <div><Label htmlFor="tp">Topic</Label><Input id="tp" value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === "Enter" && create()} placeholder="e.g. Newton's laws of motion, photosynthesis, WW1 causes" /></div>
              <div className="flex flex-wrap items-end gap-4">
                <div><Label>Questions</Label><div className="mt-1 flex gap-1">{[5, 10, 15].map((n) => <Button key={n} size="sm" variant={count === n ? "default" : "outline"} onClick={() => setCount(n)}>{n}</Button>)}</div></div>
                <div><Label>Difficulty</Label><div className="mt-1 flex gap-1">{(["easy", "medium", "hard"] as Level[]).map((l) => <Button key={l} size="sm" className="capitalize" variant={level === l ? "default" : "outline"} onClick={() => setLevel(l)}>{l}</Button>)}</div></div>
                <Button onClick={create} disabled={loading} className="ml-auto bg-gradient-primary">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {loading ? "Writing questions…" : "Generate questions"}</Button>
              </div>
            </div>
          </Card>

          {qs && (
            <>
              {submitted && (
                <Card className="border-primary/30">
                  <div className="flex items-center justify-between gap-4">
                    <div><div className="text-sm text-muted-foreground">Your score on “{quizTopic}”</div><div className="font-mono text-3xl font-semibold">{correct}/{qs.length}</div></div>
                    <Button variant="outline" onClick={() => { setPicked(qs.map(() => null)); setSubmitted(false); }}><RotateCcw className="h-4 w-4" /> Retry</Button>
                  </div>
                  <Bar className="mt-3" value={(correct / qs.length) * 100} />
                </Card>
              )}
              {qs.map((q, i) => (
                <Card key={i}>
                  <div className="mb-3 font-medium"><span className="mr-2 font-mono text-primary">{i + 1}.</span>{q.question}</div>
                  <div className="space-y-2">
                    {q.options.map((o, j) => {
                      const isPicked = picked[i] === j;
                      const right = submitted && j === q.answer;
                      const wrong = submitted && isPicked && j !== q.answer;
                      return (
                        <button key={j} disabled={submitted} onClick={() => setPicked((p) => p.map((v, k) => (k === i ? j : v)))}
                          className={cn("flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm", isPicked && !submitted && "border-primary bg-secondary", right && "border-success bg-secondary", wrong && "border-destructive", !isPicked && !right && "border-border hover:bg-muted")}>
                          {o}{right && <CheckCircle2 className="h-4 w-4 text-success" />}{wrong && <XCircle className="h-4 w-4 text-destructive" />}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && <p className="mt-3 text-sm text-muted-foreground">{q.explanation}</p>}
                </Card>
              ))}
              {!submitted && <Button size="lg" disabled={picked.some((p) => p === null)} onClick={submit}>Check my answers</Button>}
              <p className="text-xs text-muted-foreground">Questions are written by AI and can contain mistakes — double-check anything surprising against your notes.</p>
            </>
          )}
        </div>
        <Card className="h-fit">
          <SectionTitle>Past self-tests</SectionTitle>
          {tests.length ? (
            <ul className="space-y-3 text-sm">
              {[...tests].reverse().slice(0, 12).map((t) => (
                <li key={t.id}>
                  <div className="flex justify-between gap-2"><button className="truncate text-left font-medium hover:text-primary" onClick={() => setTopic(t.topic)}>{t.topic}</button><span className="font-mono">{t.correct}/{t.total}</span></div>
                  <div className="text-xs text-muted-foreground">{new Date(t.date).toLocaleDateString()}</div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">Your scores will be saved here.</p>}
        </Card>
      </div>
    </>
  );
}
