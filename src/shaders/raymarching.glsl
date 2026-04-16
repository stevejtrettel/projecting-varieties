// Intersect ray with axis-aligned box [-BOX_SIZE, BOX_SIZE]^3.
// Returns vec2(tNear, tFar). If tFar < tNear, no intersection.
vec2 boxIntersect(vec3 ro, vec3 rd) {
    vec3 inv = 1.0 / rd;
    vec3 t1 = (-vec3(BOX_SIZE) - ro) * inv;
    vec3 t2 = ( vec3(BOX_SIZE) - ro) * inv;
    vec3 tmin = min(t1, t2);
    vec3 tmax = max(t1, t2);
    float tNear = max(max(tmin.x, tmin.y), tmin.z);
    float tFar  = min(min(tmax.x, tmax.y), tmax.z);
    return vec2(tNear, tFar);
}
