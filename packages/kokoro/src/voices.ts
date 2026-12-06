// Game & sound-novel character voice presets for Japanese and English, built on Kokoro's
// voice packs and voice-vector blends (a+b@weight). Passing a preset id (e.g. "detective") to
// KokoroKatarite automatically picks the matching voice for each section's language ("ja" or "en").

export type CharacterGender = "female" | "male" | "neutral";
export type CharacterVoiceLang = "ja" | "en";

export interface CharacterVoicePreset {
  readonly id: CharacterVoiceId;
  /** Kokoro voice id or blend expression per language (e.g. "jm_kumo+am_onyx@0.32"). */
  readonly voices: Readonly<Record<CharacterVoiceLang, string>>;
  /** Short archetype label for UIs and authoring guides. */
  readonly role: string;
  readonly gender: CharacterGender;
  /** Concise description to help an LLM cast characters in a game or sound novel. */
  readonly description: string;
}

export const CHARACTER_VOICE_IDS = [
  "narrator",
  "storyteller",
  "heroine",
  "gentle",
  "cool_woman",
  "boy",
  "hero",
  "youth",
  "detective",
  "elder",
  "villain",
  "mascot",
] as const;

export type CharacterVoiceId = (typeof CHARACTER_VOICE_IDS)[number];

export const CHARACTER_VOICES: Readonly<Record<CharacterVoiceId, CharacterVoicePreset>> = {
  narrator: {
    id: "narrator",
    voices: { ja: "jf_alpha", en: "af_heart" },
    role: "Narrator",
    gender: "female",
    description: "Clear, calm, neutral female narrator for descriptions and system guidance.",
  },
  storyteller: {
    id: "storyteller",
    voices: { ja: "jf_gongitsune", en: "bf_emma" },
    role: "Storyteller",
    gender: "female",
    description: "Warm, expressive storytelling voice suited to folklore, drama, and monologues.",
  },
  heroine: {
    id: "heroine",
    voices: { ja: "jf_nezumi+jf_alpha@0.25", en: "af_bella+af_sky@0.3" },
    role: "Heroine",
    gender: "female",
    description: "Bright, youthful, energetic female lead.",
  },
  gentle: {
    id: "gentle",
    voices: { ja: "jf_tebukuro", en: "af_sarah+bf_lily@0.25" },
    role: "Gentle Woman",
    gender: "female",
    description: "Soft, kind, comforting voice for mentors, healers, and warm companions.",
  },
  cool_woman: {
    id: "cool_woman",
    voices: { ja: "jf_alpha+jm_kumo@0.22", en: "af_kore+bf_isabella@0.35" },
    role: "Cool Woman",
    gender: "female",
    description: "Slightly lower, composed, sharp female voice for rivals, officers, and stoic allies.",
  },
  boy: {
    id: "boy",
    voices: { ja: "jf_nezumi+jm_kumo@0.22", en: "af_sky+am_puck@0.4" },
    role: "Boy",
    gender: "neutral",
    description: "Light, youthful, spirited boy or androgynous young adventurer.",
  },
  hero: {
    id: "hero",
    voices: { ja: "jm_kumo", en: "am_michael" },
    role: "Hero",
    gender: "male",
    description: "Clear, steady young male protagonist.",
  },
  youth: {
    id: "youth",
    voices: { ja: "jm_kumo+am_puck@0.28", en: "am_puck+am_liam@0.3" },
    role: "Lively Youth",
    gender: "male",
    description: "Lighter, upbeat young man for cheerful friends and energetic rivals.",
  },
  detective: {
    id: "detective",
    voices: { ja: "jm_kumo+am_onyx@0.32", en: "am_onyx+bm_george@0.25" },
    role: "Detective",
    gender: "male",
    description: "Deep, calm, serious adult male for detectives, captains, and seasoned allies.",
  },
  elder: {
    id: "elder",
    voices: { ja: "jm_kumo+am_santa@0.35", en: "bm_george+am_santa@0.45" },
    role: "Elder",
    gender: "male",
    description: "Warm, seasoned elder voice for professors, village chiefs, and shopkeepers.",
  },
  villain: {
    id: "villain",
    voices: { ja: "jm_kumo+am_fenrir@0.38", en: "am_fenrir+bm_lewis@0.3" },
    role: "Villain",
    gender: "male",
    description: "Heavy, imposing low voice for antagonists, bosses, and menacing figures.",
  },
  mascot: {
    id: "mascot",
    voices: { ja: "jf_nezumi", en: "af_sky" },
    role: "Mascot",
    gender: "neutral",
    description: "High, light, playful voice for fairies, sidekicks, and cute mascots.",
  },
};

export function isCharacterVoiceId(name: string): name is CharacterVoiceId {
  return Object.prototype.hasOwnProperty.call(CHARACTER_VOICES, name);
}

/** Picks the preset language bucket ("ja" or "en") from a BCP 47 tag (default "ja"). */
function presetLang(lang = "ja"): CharacterVoiceLang {
  const primary = lang.toLowerCase().split("-")[0];
  return primary === "en" ? "en" : "ja";
}

/** Resolves a character preset id (e.g. "detective") to its Kokoro voice/blend string for `lang`, or returns raw voice names unchanged. */
export function resolveVoice(name: string, lang = "ja"): string {
  return isCharacterVoiceId(name) ? CHARACTER_VOICES[name].voices[presetLang(lang)] : name;
}

/** Lists all built-in character voice presets in canonical order. */
export function listCharacterVoices(): readonly CharacterVoicePreset[] {
  return CHARACTER_VOICE_IDS.map((id) => CHARACTER_VOICES[id]);
}
