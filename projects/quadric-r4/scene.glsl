// Projecting V(f) ⊂ R^4 into R^3
// Projection: π(x,y,z,w) = (x,y,z)
//
// Example: x² + y² - z² - w² = 0
// Projected image is x² + y² ≥ z² (exterior of double cone)

float f(vec4 p) {
    return p.x*p.x + p.y*p.y - p.z*p.z - p.w*p.w;
}

vec4 fGrad(vec4 p) {
    return vec4(2.0*p.x, 2.0*p.y, -2.0*p.z, -2.0*p.w);
}

// Search fiber over p for a root of f(p.xyz, w) = 0
float fiberSearch(vec3 p) {
    float wMin = -FIBER_RANGE;
    float wMax =  FIBER_RANGE;
    float step = (wMax - wMin) / float(FIBER_STEPS);
    float prev = f(vec4(p, wMin));
    for (int i = 1; i <= FIBER_STEPS; i++) {
        float w = wMin + step * float(i);
        float cur = f(vec4(p, w));
        if (prev * cur < 0.0) {
            // bisect to refine
            float a = w - step, b = w;
            float fa = prev;
            for (int j = 0; j < 8; j++) {
                float mid = 0.5 * (a + b);
                float fm = f(vec4(p, mid));
                if (fa * fm < 0.0) { b = mid; }
                else { a = mid; fa = fm; }
            }
            return 0.5 * (a + b);
        }
        prev = cur;
    }
    return 1e10;
}

// Normal: project ∇f onto R^3 (drop the w component)
vec3 projectedNormal(vec3 p, float w) {
    vec4 g = fGrad(vec4(p, w));
    return normalize(g.xyz);
}

const Material MAT_FRONT = Material(vec3(0.45, 0.65, 0.85), 64.0, 0.15);
const Material MAT_BACK  = Material(vec3(0.75, 0.35, 0.25), 32.0, 0.2);

vec3 render(vec3 ro, vec3 rd) {
    vec3 col = mix(vec3(0.95), vec3(0.4, 0.5, 0.8), 0.5 + 0.5 * rd.y);

    vec2 tnf = boxIntersect(ro, rd);
    float tMin = max(0.0, tnf.x);
    float tMax = tnf.y;
    if (tMax <= tMin) return col;

    float t = tMin;
    for (int i = 0; i < RAY_STEPS; i++) {
        vec3 p = ro + rd * t;
        float w = fiberSearch(p);
        if (w < 1e9) {
            vec3 n = projectedNormal(p, w);
            bool back = dot(n, rd) > 0.0;
            if (back) n = -n;
            col = shade(back ? MAT_BACK : MAT_FRONT, n, rd);
            break;
        }
        t += STEP_SIZE;
        if (t > tMax) break;
    }

    return col;
}
