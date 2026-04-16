// 3D scaffold: orbit camera → ray → render(ro, rd)
// Your project shader defines: vec3 render(vec3 ro, vec3 rd)

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
    vec3 ta = vec3(0.0);
    vec3 ro = orbitCamera(CAM_DIST, DEFAULT_RO);
    mat3 cam = setCamera(ro, ta, 0.0);
    vec3 rd = cam * normalize(vec3(uv, 2.0));
    vec3 col = render(ro, rd);
    col = pow(col, vec3(0.4545));
    fragColor = vec4(col, 1.0);
}
