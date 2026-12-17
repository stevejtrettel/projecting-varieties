import { launchScene3D } from '../../src/scene3d.js';
import shader from './scene.glsl?raw';

launchScene3D(shader, {
    BOX_SIZE: '3.0',
    CAM_DIST: '5.0',
    DEFAULT_RO: 'vec3(2.5, 2.0, 3.0)',
    STEP_SIZE: '0.01',
    RAY_STEPS: '256',
    FIBER_STEPS: '64',
    FIBER_RANGE: '3.0',
    EPSILON: '0.01',
}, {}, { maxResolution: 512 });
