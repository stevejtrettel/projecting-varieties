struct Material {
    vec3  color;
    float shininess;
    float ambient;
};

vec3 shade(Material mat, vec3 n, vec3 rd) {
    float diff = max(dot(n, LIGHT_DIR), 0.0);
    vec3 h = normalize(LIGHT_DIR - rd);
    float spec = pow(max(dot(n, h), 0.0), mat.shininess);
    return mat.color * (mat.ambient + (1.0 - mat.ambient) * diff) + vec3(spec * 0.3);
}
