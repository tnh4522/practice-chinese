"use client";

const AMBIENT_STORAGE_KEY = "hanzipath.ambient_bgm";
const AMBIENT_AUDIO_SRC = encodeURI(
  "/List Nhạc Trung Không Lời Êm Dịu Thư Giãn Đầu Óc.mp3"
);
const AMBIENT_VOLUME = 0.25;

let audioEl: HTMLAudioElement | null = null;
let userEnabled = true;
let suppressedByGame = false;
let suppressedByRoute = false;
let isActuallyPlaying = false;
const listeners = new Set<(playing: boolean) => void>();

function notifyListeners() {
  listeners.forEach((cb) => cb(isActuallyPlaying));
}

function getAudioElement(): HTMLAudioElement | null {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return null;
  }
  if (!audioEl) {
    audioEl = new Audio(AMBIENT_AUDIO_SRC);
    audioEl.loop = true;
    audioEl.volume = AMBIENT_VOLUME;
    audioEl.preload = "auto";
    audioEl.addEventListener("play", () => {
      isActuallyPlaying = true;
      notifyListeners();
    });
    audioEl.addEventListener("pause", () => {
      isActuallyPlaying = false;
      notifyListeners();
    });
  }
  return audioEl;
}

export async function tryPlayAmbientAudio(): Promise<boolean> {
  if (!userEnabled || suppressedByGame || suppressedByRoute) return false;
  const el = getAudioElement();
  if (!el) return false;

  try {
    const result = el.play();
    if (result && typeof result.then === "function") {
      await result;
    }
    isActuallyPlaying = !el.paused;
    notifyListeners();
    return isActuallyPlaying;
  } catch {
    isActuallyPlaying = false;
    notifyListeners();
    return false;
  }
}

function pauseAmbientAudio(): void {
  if (!audioEl) return;
  try {
    audioEl.pause();
  } catch {
    // Ignore in environments without HTMLMediaElement.pause
  }
  isActuallyPlaying = false;
  notifyListeners();
}

export function isAmbientBgmEnabled(): boolean {
  return userEnabled;
}

export function isAmbientBgmPlaying(): boolean {
  return isActuallyPlaying;
}

export function loadAmbientPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const stored = window.localStorage.getItem(AMBIENT_STORAGE_KEY);
    // Default to enabled so relaxing BGM auto-plays unless user turned it off
    return stored === null ? true : stored === "true";
  } catch {
    return true;
  }
}

export function setAmbientBgmEnabled(enabled: boolean): void {
  userEnabled = enabled;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(AMBIENT_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }

  if (enabled && !suppressedByGame && !suppressedByRoute) {
    void tryPlayAmbientAudio();
  } else {
    pauseAmbientAudio();
  }
  notifyListeners();
}

export function suppressAmbientForGame(suppressed: boolean): void {
  suppressedByGame = suppressed;
  if (suppressed || suppressedByRoute) {
    pauseAmbientAudio();
  } else if (userEnabled) {
    void tryPlayAmbientAudio();
  }
  notifyListeners();
}

export function suppressAmbientForRoute(suppressed: boolean): void {
  suppressedByRoute = suppressed;
  if (suppressed || suppressedByGame) {
    pauseAmbientAudio();
  } else if (userEnabled) {
    void tryPlayAmbientAudio();
  }
  notifyListeners();
}

export function subscribeAmbientBgm(
  listener: (playing: boolean) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
