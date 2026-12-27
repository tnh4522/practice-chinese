import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { TaiwanNeuralVoiceId } from "@/types";

const MAX_TEXT_LENGTH = 200;
const DEFAULT_VOICE: TaiwanNeuralVoiceId = "zh-TW-HsiaoChenNeural";

const ALLOWED_VOICES = new Set<TaiwanNeuralVoiceId>([
  "zh-TW-HsiaoChenNeural",
  "zh-TW-HsiaoYuNeural",
  "zh-TW-YunJheNeural",
]);

function resolveVoice(rawVoice: string | null): TaiwanNeuralVoiceId {
  if (rawVoice && ALLOWED_VOICES.has(rawVoice as TaiwanNeuralVoiceId)) {
    return rawVoice as TaiwanNeuralVoiceId;
  }
  return DEFAULT_VOICE;
}

async function synthesizeWithEdgeNeural(
  text: string,
  voice: TaiwanNeuralVoiceId
): Promise<Uint8Array> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 5000,
    synthesisTimeoutMs: 10000,
  });

  try {
    await tts.setMetadata(
      voice,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );
    const { audioStream } = tts.toStream(text);
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const merged = Buffer.concat(chunks);
    if (merged.byteLength === 0) {
      throw new Error("Empty Edge Neural TTS audio buffer.");
    }
    return new Uint8Array(merged);
  } finally {
    tts.close();
  }
}

async function synthesizeWithGoogleFallback(text: string): Promise<ArrayBuffer> {
  const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-TW&q=${encodeURIComponent(
    text
  )}`;
  const upstream = await fetch(upstreamUrl, {
    headers: { "User-Agent": "Mozilla/5.0" },
    cache: "force-cache",
  });
  if (!upstream.ok) {
    throw new Error(`Fallback TTS failed with status ${upstream.status}`);
  }
  const buffer = await upstream.arrayBuffer();
  if (buffer.byteLength === 0) {
    throw new Error("Empty fallback TTS audio buffer.");
  }
  return buffer;
}

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const rawText = searchParams.get("text")?.trim() ?? "";
  const voice = resolveVoice(searchParams.get("voice"));

  if (!rawText || rawText.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: "Missing or invalid text parameter." },
      { status: 400 }
    );
  }

  try {
    const audioBytes = await synthesizeWithEdgeNeural(rawText, voice);
    return new NextResponse(Buffer.from(audioBytes), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "X-TTS-Engine": `msedge-neural:${voice}`,
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    });
  } catch {
    try {
      const fallbackBuffer = await synthesizeWithGoogleFallback(rawText);
      return new NextResponse(fallbackBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "X-TTS-Engine": "google-fallback",
          "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
        },
      });
    } catch {
      return NextResponse.json(
        { error: "Failed to synthesize TTS audio." },
        { status: 502 }
      );
    }
  }
}
