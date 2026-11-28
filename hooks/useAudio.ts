"use client";

import { useCallback, useEffect, useState } from "react";
import {
  playPronunciation,
  stopAllAudio,
  type AudioPlaybackResult,
} from "@/features/audio/audio-service";
import { useProgress } from "./useProgress";

export function useAudio() {
  const { settings } = useProgress();
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastResult, setLastResult] = useState<AudioPlaybackResult | null>(null);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  const play = useCallback(
    async (text: string, audioSrc?: string) => {
      setIsPlaying(true);
      try {
        const result = await playPronunciation({
          text,
          audioSrc,
          mode: settings.preferredAudioMode,
          rate: settings.speechRate,
          enabled: settings.audioEnabled,
        });
        setLastResult(result);
        return result;
      } finally {
        setTimeout(() => setIsPlaying(false), 350);
      }
    },
    [settings.audioEnabled, settings.preferredAudioMode, settings.speechRate]
  );

  const stop = useCallback(() => {
    stopAllAudio();
    setIsPlaying(false);
  }, []);

  return {
    play,
    stop,
    isPlaying,
    lastResult,
    audioEnabled: settings.audioEnabled,
  };
}
