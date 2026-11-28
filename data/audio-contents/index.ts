import type { AudioTrackContent } from "@/types";
import { AUDIO_TRACK_CONTENTS_01_05 } from "./lessons-01-05";
import { AUDIO_TRACK_CONTENTS_06_10 } from "./lessons-06-10";
import { AUDIO_TRACK_CONTENTS_11_15 } from "./lessons-11-15";

export const ALL_AUDIO_TRACK_CONTENTS: AudioTrackContent[] = [
  ...AUDIO_TRACK_CONTENTS_01_05,
  ...AUDIO_TRACK_CONTENTS_06_10,
  ...AUDIO_TRACK_CONTENTS_11_15,
];

const audioTrackContentMap = new Map(
  ALL_AUDIO_TRACK_CONTENTS.map((item) => [item.trackId, item])
);

export function getAudioTrackContent(
  trackId: string
): AudioTrackContent | undefined {
  return audioTrackContentMap.get(trackId);
}
