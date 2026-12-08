import { Headphones, Play, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, SectionTitle } from "@/components/kit";
import { useStudyAudio } from "@/hooks/useStudyAudio";
import { AMBIENTS } from "@/lib/study-audio";
import { useT } from "@/lib/i18n";

export function StudyAudioPlayer() {
  const { settings, playing, error, update, start, stop } = useStudyAudio();
  const t = useT();
  return (
    <Card>
      <SectionTitle><span className="inline-flex items-center gap-2"><Headphones className="h-4 w-4 text-primary" />{t("Focus audio")}</span></SectionTitle>
      <p className="mb-4 text-sm text-muted-foreground">{t("Use stereo headphones for the intended binaural effect. Keep playback at a comfortable volume.")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>{t("Binaural beat difference")} · {settings.beatHz} Hz</Label>
          <Slider aria-label={t("Binaural beat difference")} value={[settings.beatHz]} min={4} max={40} step={0.5} onValueChange={(v) => { const beatHz = v[0]; if (beatHz !== undefined) update({ beatHz }); }} />
          <p className="text-xs text-muted-foreground">{t("Left ear")}: 200 Hz · {t("Right ear")}: {200 + settings.beatHz} Hz</p>
        </div>
        <div className="space-y-2">
          <Label>{t("Ambient sound")}</Label>
          <Select value={settings.ambient} onValueChange={(value) => {
            const ambient = AMBIENTS.find((item) => item.id === value)?.id;
            if (ambient) update({ ambient });
          }}>
            <SelectTrigger aria-label={t("Ambient sound")}><SelectValue /></SelectTrigger>
            <SelectContent>{AMBIENTS.map((item) => <SelectItem key={item.id} value={item.id}>{t(item.label)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="flex items-center justify-between"><span className="inline-flex items-center gap-2"><Volume2 className="h-4 w-4" />{t("Volume")}</span><span>{Math.round(settings.volume * 100)}%</span></Label>
          <Slider aria-label={t("Volume")} value={[settings.volume]} min={0} max={0.3} step={0.01} onValueChange={(v) => { const volume = v[0]; if (volume !== undefined) update({ volume }); }} />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center justify-between"><span>{t("Audio duration")}</span><span>{settings.durationMinutes} min</span></Label>
          <Slider aria-label={t("Audio duration")} value={[settings.durationMinutes]} min={5} max={60} step={5} onValueChange={(v) => { const durationMinutes = v[0]; if (durationMinutes !== undefined) update({ durationMinutes }); }} />
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{t(error)}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {!playing ? <Button onClick={() => void start()}><Play className="h-4 w-4" />{t("Start audio")}</Button> : <Button variant="secondary" onClick={stop}><Square className="h-4 w-4" />{t("Stop audio")}</Button>}
        <span className="text-xs text-muted-foreground">{playing ? <span className="inline-flex items-center gap-2"><span className="audio-equalizer" role="img" aria-label={t("Audio playing")}>{Array.from({ length: 5 }, (_, i) => <span key={i} />)}</span>{t("Playing locally")}</span> : t("Audio is off")}</span>
      </div>
    </Card>
  );
}
