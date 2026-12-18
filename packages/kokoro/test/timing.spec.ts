import { expect, it } from "vitest";
import { parse } from "@yomiscript/core";
import { plan, wordTimes } from "@yomiscript/kokoro";
it("uses rendered steps including leading silence without inferring audio", () => {
  const ys = "ja /a<t:あ> i<t:い> ↘/";
  const [s] = plan(ys);
  const dur = s.uid.map(() => 2);
  const texts = parse(ys).texts;
  const [a, b] = wordTimes(s, dur, texts, 1);
  expect(a.text).toBe("あ");
  expect(a.start).toBeCloseTo(1.05);
  expect(b.text).toBe("い");
  expect(b.start).toBeGreaterThanOrEqual(a.end);
  expect(b.end).toBeCloseTo(1 + (dur.length - 1) * 0.05);
  expect(() => wordTimes(s, [], texts)).toThrow();
  expect(() => wordTimes(s, dur, [])).toThrow();
});
