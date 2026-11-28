"use client";

import { suppressAmbientForGame } from "./ambient-music";

export type GameSfxType = "select" | "correct" | "wrong" | "victory";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedCtx || sharedCtx.state === "closed") {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  peakGain: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playGameSfx(type: GameSfxType): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (type) {
    case "select":
      playTone(ctx, 520, 0, 0.07, "sine", 0.08);
      break;
    case "correct":
      // Bright ascending chime (C5 -> E5 -> G5)
      playTone(ctx, 523.25, 0, 0.14, "triangle", 0.14);
      playTone(ctx, 659.25, 0.07, 0.16, "triangle", 0.14);
      playTone(ctx, 783.99, 0.14, 0.24, "sine", 0.15);
      break;
    case "wrong":
      // Distinct descending "uh-oh" buzzer (F4 -> B3) so it cuts cleanly through BGM
      playTone(ctx, 349.23, 0, 0.13, "sawtooth", 0.18);
      playTone(ctx, 246.94, 0.11, 0.24, "sawtooth", 0.2);
      break;
    case "victory":
      // Warm 4-note fanfare (C5 -> E5 -> G5 -> C6)
      playTone(ctx, 523.25, 0, 0.16, "triangle", 0.13);
      playTone(ctx, 659.25, 0.1, 0.16, "triangle", 0.13);
      playTone(ctx, 783.99, 0.2, 0.18, "triangle", 0.14);
      playTone(ctx, 1046.5, 0.32, 0.36, "sine", 0.16);
      break;
  }
}

// Gentle C-major pentatonic ambient study-game loop
const BGM_MELODY = [
  523.25, // C5
  659.25, // E5
  783.99, // G5
  659.25, // E5
  587.33, // D5
  659.25, // E5
  440.0,  // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  783.99, // G5
  659.25, // E5
  587.33, // D5
  523.25, // C5
];

const BGM_BASS = [
  130.81, // C3
  130.81,
  164.81, // E3
  164.81,
  146.83, // D3
  146.83,
  110.0,  // A2
  110.0,
  146.83, // D3
  146.83,
  164.81, // E3
  164.81,
  196.0,  // G3
  196.0,
  130.81, // C3
  130.81,
];

export interface BgmController {
  stop: () => void;
}

export function startGameBgm(): BgmController {
  suppressAmbientForGame(true);

  const ctx = getAudioContext();
  if (!ctx) {
    return {
      stop: () => {
        suppressAmbientForGame(false);
      },
    };
  }

  let step = 0;
  let stopped = false;

  const tick = () => {
    if (stopped) return;
    const idx = step % BGM_MELODY.length;
    const melodyFreq = BGM_MELODY[idx];
    const bassFreq = BGM_BASS[idx];

    playTone(ctx, melodyFreq, 0, 0.32, "sine", 0.065);
    if (idx % 2 === 0) {
      playTone(ctx, bassFreq, 0, 0.55, "triangle", 0.05);
    }
    step += 1;
  };

  tick();
  const interval = window.setInterval(tick, 340);

  return {
    stop: () => {
      stopped = true;
      window.clearInterval(interval);
      suppressAmbientForGame(false);
    },
  };
}
