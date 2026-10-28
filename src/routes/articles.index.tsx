import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Bookmark, BookmarkCheck, Clock, Compass } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Bar, Card, PageHeader } from "@/components/kit";
import { ARTICLES, CATEGORIES, type Article } from "@/lib/articles";
import { useBookmarks, useReadProgress } from "@/lib/data";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/articles/")({
  head: () => pageMeta("Study Smarter", "Practical, evidence-informed techniques for memory, focus, time management and critical thinking."),
  component: ArticlesPage,
});

export function filterArticles(list: Article[], q: string, cat: string | null, bookmarksOnly: string[] | null) {
  const s = q.trim().toLowerCase();
  return list.filter(
    (a) =>
      (!cat || a.category === cat) &&
      (!bookmarksOnly || bookmarksOnly.includes(a.slug)) &&
      (!s || [a.title, a.description, a.category, ...a.tags].some((x) => x.toLowerCase().includes(s))),
  );
}

function ArticlesPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [onlySaved, setOnlySaved] = useState(false);
  const [bookmarks, setBookmarks] = useBookmarks();
  const [progress] = useReadProgress();
  const list = useMemo(() => filterArticles(ARTICLES, q, cat, onlySaved ? bookmarks : null), [q, cat, onlySaved, bookmarks]);
  const toggle = (slug: string) => setBookmarks((b) => (b.includes(slug) ? b.filter((x) => x !== slug) : [...b, slug]));

  return (
    <>
      <PageHeader
        eyebrow="Articles"
        title="Study Smarter, Not Longer."
        subtitle="Explore practical techniques to improve your learning, memory, focus, and productivity."
        action={<Button asChild variant="outline"><Link to="/profile"><Compass className="h-4 w-4" /> Discover your learning preferences</Link></Button>}
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title or topic…" className="pl-9" aria-label="Search articles" />
        </div>
        <Button variant={onlySaved ? "default" : "outline"} onClick={() => setOnlySaved((v) => !v)}><BookmarkCheck className="h-4 w-4" /> Bookmarked ({bookmarks.length})</Button>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {[null, ...CATEGORIES].map((c) => (
          <button key={c ?? "all"} onClick={() => setCat(c)} className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors", cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary")}>
            {c ?? "All"}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <Card className="text-center text-sm text-muted-foreground">No articles match. {cat && "Articles for this category are coming soon — try another filter."}</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => (
            <Card key={a.slug} className="group flex flex-col transition-shadow hover:shadow-elegant">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">{a.category}</span>
                <button onClick={() => toggle(a.slug)} aria-label={bookmarks.includes(a.slug) ? "Remove bookmark" : "Bookmark"} className="rounded p-1 text-primary hover:bg-secondary">
                  {bookmarks.includes(a.slug) ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                </button>
              </div>
              <Link to="/articles/$slug" params={{ slug: a.slug }} className="flex-1">
                <h3 className="text-lg font-semibold leading-snug group-hover:text-primary">{a.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{a.description}</p>
              </Link>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {a.readMin} min</span>
                <span>{a.difficulty}</span>
                <span className="text-primary">{a.evidence}</span>
              </div>
              {progress[a.slug] ? <div className="mt-3 flex items-center gap-2"><Bar value={progress[a.slug] ?? 0} /><span className="font-mono text-[11px]">{progress[a.slug]}%</span></div> : null}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
