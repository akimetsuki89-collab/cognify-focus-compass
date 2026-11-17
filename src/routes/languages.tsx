import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Card, PageHeader } from "@/components/kit";
import { LANGS, useLang, useT } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/languages")({
  head: () => pageMeta("Languages", "Switch Cognify between English, Arabic, German and French."),
  component: LanguagesPage,
});

function LanguagesPage() {
  const [lang, setLang] = useLang();
  const t = useT();
  return (
    <>
      <PageHeader eyebrow="Preferences" title="Languages" subtitle="Choose the language for the app's menus and headings." />
      <div className="grid gap-4 sm:grid-cols-2">
        {LANGS.map((l) => (
          <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code} className="text-start">
            <Card className={cn("flex items-center justify-between transition-colors hover:border-primary", lang === l.code && "border-primary ring-2 ring-primary/30")}>
              <div>
                <div className="font-display text-xl" dir={l.dir}>{l.native}</div>
                <div className="text-sm text-muted-foreground">{l.name}</div>
              </div>
              {lang === l.code && <Check className="h-5 w-5 text-primary" />}
            </Card>
          </button>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">{t("Voice Assistant")}: {LANGS.find((l) => l.code === lang)?.native}</p>
    </>
  );
}
