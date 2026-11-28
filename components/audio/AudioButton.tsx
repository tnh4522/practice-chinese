"use client";

import React, { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAudio } from "@/hooks/useAudio";

interface AudioButtonProps {
  text: string;
  audioSrc?: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function AudioButton({
  text,
  audioSrc,
  label = "Nghe phát âm",
  compact = false,
  className,
}: AudioButtonProps) {
  const { play, isPlaying, audioEnabled } = useAudio();
  const [notice, setNotice] = useState<string | null>(null);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const res = await play(text, audioSrc);
    if (!res.ok && res.error) {
      setNotice(res.error);
    } else if (res.warning) {
      setNotice(res.warning);
    } else {
      setNotice(null);
    }
  };

  return (
    <div className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-card)] text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]",
          compact ? "px-2.5 py-2" : "px-3.5 py-2",
          isPlaying && "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
          !audioEnabled && "opacity-70",
          className
        )}
      >
        {audioEnabled ? (
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        {!compact && <span>{isPlaying ? "Đang phát..." : label}</span>}
      </button>
      {notice && (
        <span
          role="status"
          className="mt-1 max-w-xs text-xs leading-snug text-[var(--color-muted)]"
        >
          {notice}
        </span>
      )}
    </div>
  );
}
