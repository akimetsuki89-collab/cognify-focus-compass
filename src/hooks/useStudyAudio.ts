import { useCallback, useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { DEFAULT_STUDY_AUDIO, playStudyAudio, setStudyAudioVolume, stopStudyAudio, type StudyAudioSettings } from "@/lib/study-audio";

export function useStudyAudio() {
  const [settings, saveSettings] = useStore<StudyAudioSettings>("studyAudio", DEFAULT_STUDY_AUDIO);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => stopStudyAudio(), []);

  const update = useCallback((patch: Partial<StudyAudioSettings>) => {
    const next = { ...settings, ...patch };
    saveSettings(next);
    if (patch.volume !== undefined) setStudyAudioVolume(next.volume);
    if (playing && (patch.beatHz !== undefined || patch.ambient !== undefined || patch.durationMinutes !== undefined)) {
      void playStudyAudio(next, () => setPlaying(false)).then(() => setPlaying(true)).catch(() => {
        setPlaying(false);
        setError("Audio could not start. Check your sound settings and try again.");
      });
    }
  }, [playing, saveSettings, settings]);

  const start = useCallback(async () => {
    setError(null);
    try {
      await playStudyAudio(settings, () => setPlaying(false));
      setPlaying(true);
    } catch {
      setPlaying(false);
      setError("Audio could not start. Check your sound settings and try again.");
    }
  }, [settings]);

  const stop = useCallback(() => {
    stopStudyAudio();
    setPlaying(false);
  }, []);

  return { settings, playing, error, update, start, stop };
}
