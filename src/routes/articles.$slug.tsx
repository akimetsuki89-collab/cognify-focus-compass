import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Bookmark, BookmarkCheck, Clock, FlaskConical, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Bar, Card } from "@/components/kit";
import { getArticle, relatedArticles } from "@/lib/articles";
import { useBookmarks, useReadProgress } from "@/lib/data";

export const Route = createFileRoute("/articles/$slug")({
  loader: ({ params }) => {
    const a = getArticle(params.slug);
    if (!a) throw notFound();
    return { slug: a.slug };
  },
  head: ({ loaderData }) => {
    const a = loaderData ? getArticle(loaderData.slug) : undefined;
    const title = a ? `${a.title} · COGNIFY` : "Article · COGNIFY";
    const desc = a?.description ?? "Study Smarter article";
    return { meta: [{ title }, { name: "description", content: desc }, { property: "og:title", content: title }, { property: "og:description", content: desc }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useLoaderData();
  const a = getArticle(slug)!;
  const [bookmarks, setBookmarks] = useBookmarks();
  const [progress, setProgress] = useReadProgress();
  const ref = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const saved = bookmarks.includes(slug);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total <= 0 ? 100 : Math.round(Math.min(100, Math.max(0, (-rect.top / total) * 100)));
      setPct(p);
      if (p > (progress[slug] ?? 0)) setProgress((prev) => ({ ...prev, [slug]: Math.max(prev[slug] ?? 0, p) }));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return (
    <>
      <div className="fixed inset-x-0 top-14 z-20 md:top-0"><div className="h-1 bg-gradient-primary transition-[width]" style={{ width: `${pct}%` }} /></div>
      <Link to="/articles" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Study Smarter</Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <article ref={ref} className="min-w-0 max-w-3xl">
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-semibold text-secondary-foreground">{a.category}</span>
            <span className="inline-flex items-center gap-1 text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {a.readMin} min read</span>
            <span className="text-muted-foreground">{a.difficulty}</span>
          </div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{a.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{a.description}</p>
          <div className="mt-6 flex gap-3 rounded-xl border border-primary/20 bg-secondary p-4 text-sm">
            <FlaskConical className="h-5 w-5 shrink-0 text-primary" />
            <div><b className="text-primary">{a.evidence}.</b> {a.evidenceNote}</div>
          </div>
          <div className="prose-article mt-6">
            <h2>The problem</h2>
            {a.intro.map((p, i) => <p key={i}>{p}</p>)}
            <h2>How it works</h2>
            {a.explanation.map((p, i) => <p key={i}>{p}</p>)}
            <h2>Step by step</h2>
            <ol>{a.steps.map((s) => <li key={s.title}><b>{s.title}.</b> {s.body}</li>)}</ol>
            <h2>Example</h2>
            <p>{a.example}</p>
            <h2>Common mistakes to avoid</h2>
            <ul>{a.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            <h2>Summary</h2>
            <p>{a.summary}</p>
          </div>
          <Card className="mt-6 border-primary/30">
            <div className="flex items-center gap-2 font-semibold"><Target className="h-4 w-4 text-primary" /> Try this exercise</div>
            <p className="mt-2 text-sm">{a.exercise}</p>
          </Card>
        </article>
        <aside className="space-y-4 lg:sticky lg:top-8 lg:h-fit">
          <Card>
            <div className="mb-2 text-xs text-muted-foreground">Reading progress</div>
            <div className="flex items-center gap-2"><Bar value={Math.max(pct, progress[slug] ?? 0)} /><span className="font-mono text-xs">{Math.max(pct, progress[slug] ?? 0)}%</span></div>
            <Button variant={saved ? "secondary" : "outline"} className="mt-4 w-full" onClick={() => setBookmarks((b) => (saved ? b.filter((x) => x !== slug) : [...b, slug]))}>
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />} {saved ? "Bookmarked" : "Bookmark"}
            </Button>
            {a.technique && (
              <Button asChild className="mt-2 w-full bg-gradient-primary">
                <Link to="/study" search={{ title: a.technique.title, notes: a.technique.notes, goalType: a.technique.goalType, target: a.technique.target }}><Sparkles className="h-4 w-4" /> Try This Technique</Link>
              </Button>
            )}
          </Card>
          <Card>
            <div className="mb-3 text-sm font-semibold">Related articles</div>
            <ul className="space-y-3">
              {relatedArticles(a).map((r) => (
                <li key={r.slug}><Link to="/articles/$slug" params={{ slug: r.slug }} className="text-sm font-medium hover:text-primary">{r.title}</Link><div className="text-xs text-muted-foreground">{r.category}</div></li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </>
  );
}
