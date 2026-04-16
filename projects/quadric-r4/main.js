import { launchScene3D } from '../../src/scene3d.js';
import shader from './scene.glsl?raw';

launchScene3D(shader, {
    BOX_SIZE: 3.0,
    CAM_DIST: 6.0,
    STEP_SIZE: 0.02,
    RAY_STEPS: 128,
    FIBER_STEPS: 64,
    FIBER_RANGE: 3.0,
});
