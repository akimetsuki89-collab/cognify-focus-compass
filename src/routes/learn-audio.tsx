import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, AudioLines, BookOpen, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, PageHeader, SectionTitle } from "@/components/kit";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { ACTIVITIES, AMBIENTS, DEFAULT_STUDY_AUDIO, FREQUENCY_GUIDES, getRecommendation, type StudyActivity, type StudyAudioSettings } from "@/lib/study-audio";

export const Route = createFileRoute("/learn-audio")({
  head: () => ({
    meta: [
      { title: "Learn About Audio | Cognify" },
      { name: "description", content: "Explore binaural-beat frequencies, evidence and sound pairings for study sessions." },
      { property: "og:title", content: "Learn About Audio | Cognify" },
      { property: "og:description", content: "Explore binaural-beat frequencies, evidence and sound pairings for study sessions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LearnAudioPage,
});

function LearnAudioPage() {
  const t = useT();
  const navigate = useNavigate();
  const [settings, setSettings] = useStore<StudyAudioSettings>("studyAudio", DEFAULT_STUDY_AUDIO);
  const [leftHz, setLeftHz] = useState(200);
  const [rightHz, setRightHz] = useState(210);
  const difference = Math.abs(rightHz - leftHz);

  function chooseActivity(value: string) {
    const activity = ACTIVITIES.find((item) => item.id === value)?.id;
    if (!activity) return;
    const recommendation = getRecommendation(activity);
    setSettings((current) => ({ ...current, ...recommendation, activity }));
  }

  function setBeat(value: number) {
    setSettings((current) => ({ ...current, beatHz: value }));
  }

  function setAmbient(value: string) {
    const ambient = AMBIENTS.find((item) => item.id === value)?.id;
    if (ambient) setSettings((current) => ({ ...current, ambient }));
  }

  function setVolume(value: number) {
    setSettings((current) => ({ ...current, volume: value }));
  }

  function setDuration(value: number) {
    setSettings((current) => ({ ...current, durationMinutes: value }));
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow={t("Learn About Audio")}
        title={t("Understand Your Focus")}
        subtitle={t("Explore sound combinations as optional study experiments, with evidence limits clearly in view.")}
      />

      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="overflow-hidden">
          <SectionTitle>{t("How Binaural Beats Work")}</SectionTitle>
          <p className="mb-5 text-sm text-muted-foreground">{t("When each ear hears a slightly different tone, the brain may perceive a rhythmic beat at the difference between them.")}</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="left-tone">{t("Left ear")} (Hz)</Label>
              <Input id="left-tone" type="number" min={100} max={500} value={leftHz} onChange={(event) => setLeftHz(Number(event.target.value) || 0)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="right-tone">{t("Right ear")} (Hz)</Label>
              <Input id="right-tone" type="number" min={100} max={500} value={rightHz} onChange={(event) => setRightHz(Number(event.target.value) || 0)} />
            </div>
          </div>
          <div className="mt-5 rounded-md border bg-muted/40 p-4">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="font-medium">{t("Perceived difference")}</span>
              <span className="font-semibold text-primary">{difference} Hz</span>
            </div>
            <WaveDemo difference={difference} />
            <p className="mt-2 text-xs text-muted-foreground">{t("Illustrative waveform; frequencies are compressed so the difference is visible.")}</p>
          </div>
          <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground"><Headphones className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{t("Stereo headphones are needed for the intended effect.")}</p>
        </Card>

        <Card>
          <SectionTitle>{t("Understanding Frequencies")}</SectionTitle>
          <div className="divide-y">
            {FREQUENCY_GUIDES.map((guide) => (
              <article key={guide.name} className="py-4 first:pt-1 last:pb-1">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold">{guide.name}</h3>
                  <span className="text-sm text-primary">{guide.range}</span>
                </div>
                <p className="text-sm">{t(guide.association)}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t(guide.use)}</p>
                <p className="mt-2 text-xs text-muted-foreground">{t(guide.limitation)}</p>
              </article>
            ))}
          </div>
        </Card>
      </section>

      <section>
        <SectionTitle>{t("Find Your Study Combination")}</SectionTitle>
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card className="space-y-5">
            <div className="space-y-2">
              <Label>{t("Choose an activity")}</Label>
              <Select value={settings.activity} onValueChange={chooseActivity}>
                <SelectTrigger aria-label={t("Choose an activity")}><SelectValue /></SelectTrigger>
                <SelectContent>{ACTIVITIES.map((item) => <SelectItem key={item.id} value={item.id}>{t(item.label)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("Suggested frequency")} · {settings.beatHz} Hz</Label>
              <Slider aria-label={t("Suggested frequency")} value={[settings.beatHz]} min={4} max={40} step={0.5} onValueChange={(v) => { const value = v[0]; if (value !== undefined) setBeat(value); }} />
            </div>
            <div className="space-y-2">
              <Label>{t("Ambient sound")}</Label>
              <Select value={settings.ambient} onValueChange={setAmbient}>
                <SelectTrigger aria-label={t("Ambient sound")}><SelectValue /></SelectTrigger>
                <SelectContent>{AMBIENTS.map((item) => <SelectItem key={item.id} value={item.id}>{t(item.label)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="flex justify-between"><span>{t("Recommended volume")}</span><span>{Math.round(settings.volume * 100)}%</span></Label>
              <Slider aria-label={t("Recommended volume")} value={[settings.volume]} min={0} max={0.3} step={0.01} onValueChange={(v) => { const value = v[0]; if (value !== undefined) setVolume(value); }} />
            </div>
            <div className="space-y-2">
              <Label className="flex justify-between"><span>{t("Suggested duration")}</span><span>{settings.durationMinutes} min</span></Label>
              <Slider aria-label={t("Suggested duration")} value={[settings.durationMinutes]} min={5} max={60} step={5} onValueChange={(v) => { const value = v[0]; if (value !== undefined) setDuration(value); }} />
            </div>
          </Card>
          <Card className="flex flex-col justify-between gap-6">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary"><AudioLines className="h-4 w-4" />{t("Suggested pairing")}</div>
              <h3 className="text-xl font-semibold">{settings.beatHz} Hz · {t(AMBIENTS.find((item) => item.id === settings.ambient)?.label ?? "No ambient sound")}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(getRecommendation(settings.activity).reason)}</p>
              <p className="mt-4 text-sm text-muted-foreground">{t("These are experimental starting suggestions, not scientifically proven optimal pairings.")}</p>
            </div>
            <Button className="w-full sm:w-fit" onClick={() => void navigate({ to: "/session" })}>
              <BookOpen className="h-4 w-4" />{t("Apply to Focus Session")}<ArrowRight className="h-4 w-4" />
            </Button>
          </Card>
        </div>
      </section>

      <Card>
        <SectionTitle>{t("Scientific Evidence & Safety")}</SectionTitle>
        <ul className="grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
          <li>{t("Binaural beats do not guarantee changes in concentration. Research findings are mixed, and students may respond differently.")}</li>
          <li>{t("They are not a substitute for studying, sleep, or breaks. Keep sound comfortable and stop whenever you want.")}</li>
          <li>{t("Cognify does not measure brainwave activity.")}</li>
          <li>{t("The sound textures are synthesized in your browser; no recording is uploaded.")}</li>
        </ul>
      </Card>
    </div>
  );
}

function WaveDemo({ difference }: { difference: number }) {
  const left = wavePath(6, 42);
  const right = wavePath(6 + Math.min(difference, 40) / 28, 93);
  const combined = combinedWavePath(Math.max(difference, 0), 147);
  return (
    <svg viewBox="0 0 600 165" role="img" aria-label={`Illustrative left and right sound waves; perceived difference ${difference} hertz`} className="h-40 w-full overflow-visible text-primary">
      <path d={left} fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-pulse motion-reduce:animate-none" />
      <path d={right} fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-pulse motion-reduce:animate-none opacity-65" />
      <path d={combined} fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-40" />
      <text x="8" y="16" className="fill-muted-foreground" fontSize="12">L</text>
      <text x="8" y="69" className="fill-muted-foreground" fontSize="12">R</text>
      <text x="8" y="125" className="fill-muted-foreground" fontSize="12">Δ</text>
    </svg>
  );
}

function wavePath(cycles: number, center: number) {
  return Array.from({ length: 121 }, (_, index) => {
    const x = index * 5;
    const y = center + Math.sin((index / 120) * Math.PI * 2 * cycles) * 17;
    return `${index === 0 ? "M" : "L"}${x},${y.toFixed(2)}`;
  }).join(" ");
}

function combinedWavePath(difference: number, center: number) {
  return Array.from({ length: 121 }, (_, index) => {
    const x = index * 5;
    const progress = index / 120;
    const carrier = Math.sin(progress * Math.PI * 2 * 6.3);
    const envelope = Math.cos(progress * Math.PI * Math.min(difference, 40) / 2.5);
    const y = center + carrier * envelope * 11;
    return `${index === 0 ? "M" : "L"}${x},${y.toFixed(2)}`;
  }).join(" ");
}
