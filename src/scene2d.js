import { createEngine } from './engine.js';

export function launchScene2D(shaderSource, uniforms = {}) {
  const engine = createEngine(document.body, shaderSource, uniforms);
  engine.setContinuous(true);
  engine.start();
  return engine;
}
