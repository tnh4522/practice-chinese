import { NextResponse } from "next/server";

const MAX_TEXT_LENGTH = 200;

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const rawText = searchParams.get("text")?.trim() ?? "";

  if (!rawText || rawText.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: "Missing or invalid text parameter." },
      { status: 400 }
    );
  }

  const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-TW&q=${encodeURIComponent(
    rawText
  )}`;

  try {
    const upstream = await fetch(upstreamUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      cache: "force-cache",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Upstream TTS unavailable." },
        { status: 502 }
      );
    }

    const audioBuffer = await upstream.arrayBuffer();
    if (audioBuffer.byteLength === 0) {
      return NextResponse.json(
        { error: "Empty TTS audio returned." },
        { status: 502 }
      );
    }

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reach TTS service." },
      { status: 502 }
    );
  }
}
