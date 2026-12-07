// Tests for Engine per-part executionProviders (e.g. WEBGPU_DEC) and array provider options.
// No ONNX models or network access required.
import { describe, expect, it } from "vitest";
import { Engine, WEBGPU_DEC, type Ort } from "../src/index.ts";

describe("Engine executionProviders", () => {
  it("passes per-part executionProviders (WEBGPU_DEC) and array providers to InferenceSession.create", async () => {
    const calls: { path: string; executionProviders: unknown }[] = [];
    const fakeOrt = {
      InferenceSession: {
        create(model: Uint8Array | ArrayBuffer, options?: { executionProviders?: unknown }) {
          const path = new TextDecoder().decode(model);
          calls.push({ path, executionProviders: options?.executionProviders });
          return Promise.resolve({});
        },
      },
      Tensor: class {},
    } as unknown as Ort;
    const load = (path: string) => Promise.resolve(new TextEncoder().encode(path));

    await new Engine(fakeOrt, load).init({ executionProviders: WEBGPU_DEC });
    expect(calls).toEqual([
      { path: "models/enc.onnx", executionProviders: ["wasm"] },
      { path: "models/f0n.onnx", executionProviders: ["wasm"] },
      { path: "models/dec.onnx", executionProviders: ["webgpu", "wasm"] },
    ]);

    calls.length = 0;
    await new Engine(fakeOrt, load).init({ executionProviders: ["cpu"] });
    expect(calls.map((c) => c.executionProviders)).toEqual([["cpu"], ["cpu"], ["cpu"]]);
  });
});
