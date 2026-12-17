// DEBUG: just render a sphere to confirm the scaffold is stable
// If this changes when you orbit, the problem is in the scaffold.
// If it's stable, the problem is in the fiber search.

vec3 render(vec3 ro, vec3 rd) {
    vec3 col = vec3(0.0);

    vec2 tnf = boxIntersect(ro, rd);
    float tMin = max(0.0, tnf.x);
    float tMax = tnf.y;
    if (tMax <= tMin) return col;

    float t = tMin;
    for (int i = 0; i < RAY_STEPS; i++) {
        vec3 p = ro + rd * t;
        if (dot(p, p) < 1.0) {
            col = vec3(1.0);
            break;
        }
        t += STEP_SIZE;
        if (t > tMax) break;
    }

    return col;
}
