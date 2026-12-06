// Tests for Japanese & English game character voice presets, blend syntax, and per-utterance voice overrides.
// No ONNX models or network access required.
import { describe, expect, it } from "vitest";
import {
  CHARACTER_VOICES,
  CHARACTER_VOICE_IDS,
  KokoroKatarite,
  isCharacterVoiceId,
  listCharacterVoices,
  resolveVoice,
  type Engine,
  type PlannedSection,
} from "../src/index.ts";

const VOICE_NAME = /^[a-z]{2}_[a-z]+$/;
const BLEND_EXPR = /^[a-z]{2}_[a-z]+\+[a-z]{2}_[a-z]+@0\.\d+$/;
const isValidVoiceExpr = (v: string): boolean => VOICE_NAME.test(v) || BLEND_EXPR.test(v);

function makeFakeEngine(): { engine: Engine; seen: string[] } {
  const seen: string[] = [];
  const engine = {
    synthSection(sec: PlannedSection) {
      seen.push(sec.voice);
      return Promise.resolve({
        audio: new Float32Array(2400),
        f0: new Float32Array(10),
        f0new: new Float32Array(10),
        dur: sec.ids.map(() => 1),
      });
    },
  } as unknown as Engine;
  return { engine, seen };
}

describe("character voice presets", () => {
  it("lists all presets in canonical order with valid Kokoro voice/blend strings for ja and en", () => {
    const list = listCharacterVoices();
    expect(list.map((p) => p.id)).toEqual([...CHARACTER_VOICE_IDS]);
    for (const preset of list) {
      expect(isValidVoiceExpr(preset.voices.ja)).toBe(true);
      expect(isValidVoiceExpr(preset.voices.en)).toBe(true);
      expect(preset.voices.ja.startsWith("jf_") || preset.voices.ja.startsWith("jm_")).toBe(true);
      expect(/^[ab][fm]_/.test(preset.voices.en)).toBe(true);
      expect(isCharacterVoiceId(preset.id)).toBe(true);
      expect(resolveVoice(preset.id, "ja")).toBe(preset.voices.ja);
      expect(resolveVoice(preset.id, "en-US")).toBe(preset.voices.en);
      expect(resolveVoice(preset.id, "en-GB")).toBe(preset.voices.en);
    }
  });

  it("passes raw Kokoro voice and blend expressions through unchanged", () => {
    expect(isCharacterVoiceId("jf_alpha")).toBe(false);
    expect(resolveVoice("jf_alpha", "ja")).toBe("jf_alpha");
    expect(resolveVoice("af_heart", "en-US")).toBe("af_heart");
    expect(resolveVoice("jm_kumo+am_onyx@0.4", "ja")).toBe("jm_kumo+am_onyx@0.4");
  });

  it("resolves preset ids per section language in KokoroKatarite.speak()", async () => {
    const { engine, seen } = makeFakeEngine();
    const katarite = new KokoroKatarite(engine, { voice: "narrator" });
    const ja = "ja /konnitɕiwa<t:こんにちは> ↘/";
    const en = "en-US /həˈloʊ<t:Hello> ↘/";

    await katarite.speak(ja);
    await katarite.speak(en);
    await katarite.speak(ja, { voice: "detective" });
    await katarite.speak(en, { voice: "detective" });
    await katarite.speak(en, { voice: "am_puck+am_liam@0.5" });

    expect(seen).toEqual([
      CHARACTER_VOICES.narrator.voices.ja,
      CHARACTER_VOICES.narrator.voices.en,
      CHARACTER_VOICES.detective.voices.ja,
      CHARACTER_VOICES.detective.voices.en,
      "am_puck+am_liam@0.5",
    ]);
  });
});
