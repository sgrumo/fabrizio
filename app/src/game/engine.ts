import type { AbstractEngine } from "@babylonjs/core/Engines/abstractEngine";
import { Engine } from "@babylonjs/core/Engines/engine";
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";

// It's a game — we want the discrete GPU, battery be damned. If the hint isn't
// honoured the browser silently falls back, so no extra handling is needed.
const WEBGPU_OPTIONS = {
  powerPreference: "high-performance",
  antialias: true,
  adaptToDeviceRatio: true,
} as const;

const WEBGL_OPTIONS = {
  powerPreference: "high-performance",
  adaptToDeviceRatio: true,
} as const;

/**
 * Creates a WebGPU engine when the platform supports it, falling back to WebGL.
 * Both ask for a high-performance adapter. WebGPU needs async initialisation,
 * hence the Promise.
 */
export async function createEngine(
  canvas: HTMLCanvasElement,
): Promise<AbstractEngine> {
  if (await WebGPUEngine.IsSupportedAsync) {
    try {
      const engine = new WebGPUEngine(canvas, WEBGPU_OPTIONS);
      await engine.initAsync();
      return engine;
    } catch {
      // Support was advertised but init failed — drop down to WebGL below.
    }
  }
  return new Engine(canvas, true, WEBGL_OPTIONS);
}
