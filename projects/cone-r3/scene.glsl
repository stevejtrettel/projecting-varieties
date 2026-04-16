// Algebraic surface in R^3: the cone x² + y² - z² = 0

float f(vec3 p) {
    return p.x*p.x + p.y*p.y - p.z*p.z;
}

vec3 fGrad(vec3 p) {
    return vec3(2.0*p.x, 2.0*p.y, -2.0*p.z);
}

const Material MAT_FRONT = Material(vec3(0.45, 0.65, 0.85), 64.0, 0.15);
const Material MAT_BACK  = Material(vec3(0.75, 0.35, 0.25), 32.0, 0.2);

vec3 render(vec3 ro, vec3 rd) {
    vec3 col = mix(vec3(0.95), vec3(0.4, 0.5, 0.8), 0.5 + 0.5 * rd.y);

    vec2 tnf = boxIntersect(ro, rd);
    float tMin = max(0.0, tnf.x);
    float tMax = tnf.y;
    if (tMax <= tMin) return col;

    // Sign-change march along the ray
    float t = tMin;
    float prev = f(ro + rd * t);
    for (int i = 0; i < RAY_STEPS; i++) {
        t += STEP_SIZE;
        if (t > tMax) break;
        vec3 p = ro + rd * t;
        float cur = f(p);
        if (prev * cur < 0.0) {
            // bisect to refine
            float a = t - STEP_SIZE, b = t;
            for (int j = 0; j < 8; j++) {
                float mid = 0.5 * (a + b);
                float fm = f(ro + rd * mid);
                if (prev * fm < 0.0) b = mid;
                else { a = mid; prev = fm; }
            }
            t = 0.5 * (a + b);
            p = ro + rd * t;
            vec3 n = normalize(fGrad(p));
            bool back = dot(n, rd) > 0.0;
            if (back) n = -n;
            if (back) col = shade(MAT_BACK, n, rd);
            else      col = shade(MAT_FRONT, n, rd);
            break;
        }
        prev = cur;
    }

    return col;
}
