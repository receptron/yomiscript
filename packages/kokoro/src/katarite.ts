// The Kokoro Katarite behind the shared interface (core's Katarite): YomiScript in, audio and span times out.
import { parse, type Katarite, type SpanTime, type Speech } from "@yomiscript/core";
import type { Engine } from "./engine.ts";
import { plan, SR, type PlannedSection } from "./plan.ts";
import { join } from "./render.ts";
import { resolveVoice } from "./voices.ts";

/** audio samples per duration step of Kokoro's predictor (24 kHz, 2 frames of 300 samples) */
export const SAMPLES_PER_STEP = 600;

/** Times in seconds of the original <t:…> words, from the exact steps used
 * to render a section. No inference or waveform is needed. */
export function wordTimes(sec: PlannedSection, dur: readonly number[], texts: readonly string[], offset = 0) {
  if (!Number.isFinite(offset) || offset < 0 || dur.length !== sec.uid.length || dur.some((d) => !Number.isSafeInteger(d) || d < 0))
    throw new RangeError("Invalid duration steps or offset");
  return spanTimes(sec, dur, offset).map((time) => {
    const text = texts.at(time.span);
    if (text === undefined) throw new RangeError("Missing original text");
    return { ...time, text };
  });
}

function spanTimes(sec: PlannedSection, dur: readonly number[], offset: number): SpanTime[] {
  // a unit lasts as long as its ids; a span from its first unit's start to its last unit's end
  const T = new Map<number, SpanTime>();
  let t = offset;
  sec.uid.forEach((k, i) => {
    const d = (dur[i] * SAMPLES_PER_STEP) / SR,
      span = k >= 0 ? sec.toks[k]?.span : undefined;
    if (span !== undefined) {
      const x = T.get(span);
      if (x) x.end = t + d;
      else T.set(span, { span, start: t, end: t + d });
    }
    t += d;
  });
  return [...T.values()];
}

export interface KokoroOptions {
  /** a Kokoro voice, blend (a+b@0.3), or character preset id (e.g. "detective") for every section instead of each language's default */
  voice?: string;
}
export interface KokoroSpeakOptions {
  /** override the voice for this utterance (Kokoro voice, blend, or character preset id) */
  voice?: string;
}
export class KokoroKatarite implements Katarite {
  readonly name = "kokoro";
  readonly languages = ["ja", "en", "fr", "zh"] as const;
  private E: Engine;
  private voice?: string;
  constructor(engine: Engine, options: KokoroOptions = {}) {
    this.E = engine;
    this.voice = options.voice;
  }
  async speak(ys: string, options: KokoroSpeakOptions = {}): Promise<Speech> {
    const P = plan(ys),
      audio: Float32Array[] = [],
      times: SpanTime[] = [];
    const voice = options.voice ?? this.voice;
    let offset = 0;
    for (const sec of P) {
      if (voice) sec.voice = resolveVoice(voice, sec.lang);
      const r = await this.E.synthSection(sec);
      audio.push(r.audio);
      times.push(...spanTimes(sec, r.dur, offset)); // several sections: approximate, join() trims and adds a gap
      offset += r.audio.length / SR;
    }
    return { samples: audio.length === 1 ? audio[0] : join(audio), sampleRate: SR, texts: parse(ys).texts, times };
  }
}
