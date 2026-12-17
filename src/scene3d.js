import { createEngine } from './engine.js';

import cameraGLSL      from './shaders/camera.glsl?raw';
import shadingGLSL     from './shaders/shading.glsl?raw';
import raymarchingGLSL from './shaders/raymarching.glsl?raw';
import scaffold3dGLSL  from './shaders/scaffold3d.glsl?raw';

export function launchScene3D(projectShader, config = {}, uniforms = {}, opts = {}) {
  const defines = Object.entries({
    BOX_SIZE: '3.0',
    CAM_DIST: '6.0',
    DEFAULT_RO: 'vec3(3.0, 2.0, 4.0)',
    LIGHT_DIR: 'normalize(vec3(0.4, 1.0, 0.3))',
    ...config,
  }).map(([k, v]) => `#define ${k} ${v}`).join('\n') + '\n';

  const shader = defines + cameraGLSL + shadingGLSL + raymarchingGLSL + projectShader + scaffold3dGLSL;

  const engine = createEngine(document.body, shader, uniforms, opts);
  engine.setContinuous(true);
  engine.start();
  return engine;
}
