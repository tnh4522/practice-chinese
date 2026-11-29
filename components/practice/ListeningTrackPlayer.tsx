"use client";

import React, { useRef, useState } from "react";
import { Headphones, Pause, Play, RotateCcw } from "lucide-react";
import { encodeAssetPath } from "@/lib/utils";
import type { AudioTrack } from "@/types";

interface ListeningTrackPlayerProps {
  tracks: AudioTrack[];
  heading?: string;
  selectedTrackId?: string;
  onSelectTrack?: (track: AudioTrack) => void;
}

export function ListeningTrackPlayer({
  tracks,
  heading = "Audio luyện nghe MP3 (Giáo trình Đương Đại 1)",
  selectedTrackId,
  onSelectTrack,
}: ListeningTrackPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    tracks[0]?.id ?? ""
  );
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (tracks.length === 0) return null;

  const activeTrackId = selectedTrackId ?? internalSelectedId;
  const currentTrack =
    tracks.find((track) => track.id === activeTrackId) ?? tracks[0];
  const isPlaying = playingTrackId === currentTrack.id;

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    setErrorMsg(null);

    if (isPlaying) {
      el.pause();
      setPlayingTrackId(null);
    } else {
      try {
        el.playbackRate = playbackRate;
        await el.play();
        setPlayingTrackId(currentTrack.id);
      } catch {
        setPlayingTrackId(null);
        setErrorMsg("Trình duyệt không thể phát tệp MP3 này. Hãy thử chọn track khác.");
      }
    }
  };

  const handleSelectTrack = (track: AudioTrack) => {
    setInternalSelectedId(track.id);
    onSelectTrack?.(track);
    setErrorMsg(null);
    setPlayingTrackId(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  return (
    <div className="surface-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-jade-soft)] text-[var(--color-jade)]">
            <Headphones className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">
              {heading}
            </h3>
            <p className="text-xs text-[var(--color-muted)]">
              {currentTrack.title}
              {currentTrack.description ? ` · ${currentTrack.description}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {[0.8, 1, 1.2].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => handleRateChange(rate)}
              className={`min-h-[36px] rounded-lg px-2.5 text-xs font-semibold tabular-nums ${
                playbackRate === rate
                  ? "bg-[var(--color-primary)] text-white"
                  : "border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={handleTogglePlay}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-dark)] sm:flex-none"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Tạm dừng</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Phát audio MP3</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (audioRef.current) {
              audioRef.current.currentTime = 0;
            }
          }}
          aria-label="Phát lại từ đầu"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-paper)] px-3.5 py-2 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Từ đầu</span>
        </button>

        <audio
          key={currentTrack.id}
          ref={audioRef}
          controls
          preload="none"
          src={encodeAssetPath(currentTrack.src)}
          onPlay={() => setPlayingTrackId(currentTrack.id)}
          onPause={() => setPlayingTrackId(null)}
          onEnded={() => setPlayingTrackId(null)}
          onError={() => {
            setPlayingTrackId(null);
            setErrorMsg("Không tải được tệp MP3 cục bộ.");
          }}
          className="h-10 w-full sm:min-w-[200px] sm:flex-1"
        />
      </div>

      {tracks.length > 1 && (
        <div className="mt-3.5 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
          {tracks.map((track) => {
            const active = track.id === currentTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectTrack(track)}
                className={`min-h-[38px] truncate rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors sm:min-h-[40px] sm:px-3 sm:text-center ${
                  active
                    ? "bg-[var(--color-ink)] text-[var(--color-card)]"
                    : "border border-[var(--color-border)] bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-alt)]"
                }`}
              >
                {track.title}
              </button>
            );
          })}
        </div>
      )}

      {errorMsg && (
        <p role="alert" className="mt-2 text-xs text-[var(--color-danger)]">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
