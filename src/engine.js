// Minimal WebGL2 fullscreen fragment-shader engine.
// Adapted from cubic-lines/src/core/engine.js.
//
// Usage:
//   const engine = createEngine(container, fragmentSource, { myUniform: 'vec3' });
//   engine.setUniformValue('myUniform', new Float32Array([1, 0, 0]));
//   engine.start();

const VERT = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0;
  gl_Position = vec4(p, 0, 1);
}`;

function parseUniform(spec) {
  const m = spec.match(/^(\w+)(?:\[(\d+)\])?$/);
  if (!m) throw new Error(`Bad uniform spec: "${spec}"`);
  return { type: m[1], count: m[2] ? parseInt(m[2]) : 1 };
}

function buildPreamble(uniforms) {
  const lines = [
    '#version 300 es',
    'precision highp float;',
    'uniform vec2  iResolution;',
    'uniform float iTime;',
    'uniform vec4  iMouse;',
  ];
  for (const [name, spec] of Object.entries(uniforms)) {
    const { type, count } = parseUniform(spec);
    lines.push(count > 1
      ? `uniform ${type} ${name}[${count}];`
      : `uniform ${type} ${name};`);
  }
  lines.push(
    'out vec4 _fragColor;',
    'void mainImage(out vec4, in vec2);',
    'void main() { mainImage(_fragColor, gl_FragCoord.xy); }',
  );
  return lines.join('\n') + '\n';
}

function compileShader(gl, type, source) {
  const s = gl.createShader(type);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`Shader compile error:\n${log}`);
  }
  return s;
}

function linkProgram(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(p);
    gl.deleteProgram(p);
    throw new Error(`Program link error:\n${log}`);
  }
  return p;
}

export function createEngine(container, fragmentBody, uniforms = {}, opts = {}) {
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';

  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!gl) throw new Error('WebGL2 not supported');

  // Compile
  const preamble = buildPreamble(uniforms);
  const fragSource = preamble + fragmentBody;
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
  let fs;
  try {
    fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);
  } catch (e) {
    // Print numbered source for debugging
    const numbered = fragSource.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n');
    console.error(numbered);
    throw e;
  }
  const prog = linkProgram(gl, vs, fs);
  gl.useProgram(prog);

  // Built-in uniform locations
  const uResolution = gl.getUniformLocation(prog, 'iResolution');
  const uTime = gl.getUniformLocation(prog, 'iTime');
  const uMouse = gl.getUniformLocation(prog, 'iMouse');

  // Custom uniform locations
  const customUniforms = {};
  for (const [name, spec] of Object.entries(uniforms)) {
    const { type, count } = parseUniform(spec);
    const locName = count > 1 ? name + '[0]' : name;
    customUniforms[name] = {
      loc: gl.getUniformLocation(prog, locName),
      type,
      count,
    };
  }
  const uniformValues = {};

  // Mouse state (Shadertoy convention)
  const mouse = new Float32Array(4);
  let mouseDown = false;

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse[0] = (e.clientX - r.left) * (canvas.width / r.width);
    mouse[1] = canvas.height - (e.clientY - r.top) * (canvas.height / r.height);
    requestRender();
  });
  canvas.addEventListener('mousedown', (e) => {
    mouseDown = true;
    const r = canvas.getBoundingClientRect();
    mouse[2] = (e.clientX - r.left) * (canvas.width / r.width);
    mouse[3] = canvas.height - (e.clientY - r.top) * (canvas.height / r.height);
    requestRender();
  });
  canvas.addEventListener('mouseup', () => { mouseDown = false; requestRender(); });

  // Resize
  const maxRes = opts.maxResolution || Infinity;
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.min(dpr, maxRes / Math.max(canvas.clientWidth, canvas.clientHeight));
    const w = Math.round(canvas.clientWidth * scale);
    const h = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  // Render loop
  const startTime = performance.now() / 1000;
  let renderPending = false;
  let continuous = false;
  let started = false;

  function requestRender() {
    if (started && !renderPending) {
      renderPending = true;
      requestAnimationFrame(render);
    }
  }

  function render() {
    renderPending = false;
    const time = performance.now() / 1000 - startTime;
    resize();

    // Upload built-ins
    gl.uniform2f(uResolution, canvas.width, canvas.height);
    gl.uniform1f(uTime, time);
    gl.uniform4f(uMouse,
      mouse[0], mouse[1],
      mouseDown ? mouse[2] : -Math.abs(mouse[2]),
      mouseDown ? mouse[3] : -Math.abs(mouse[3]));

    // Upload custom uniforms
    for (const [name, u] of Object.entries(customUniforms)) {
      const val = uniformValues[name];
      if (val == null) continue;
      switch (u.type) {
        case 'float': gl.uniform1fv(u.loc, val instanceof Float32Array ? val : [val]); break;
        case 'vec2':  gl.uniform2fv(u.loc, val); break;
        case 'vec3':  gl.uniform3fv(u.loc, val); break;
        case 'vec4':  gl.uniform4fv(u.loc, val); break;
        case 'mat3':  gl.uniformMatrix3fv(u.loc, false, val); break;
        case 'mat4':  gl.uniformMatrix4fv(u.loc, false, val); break;
        case 'int':   gl.uniform1iv(u.loc, val instanceof Int32Array ? val : [val]); break;
      }
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (continuous) requestRender();
  }

  return {
    canvas,
    gl,
    setUniformValue(name, value) {
      uniformValues[name] = value;
      requestRender();
    },
    requestRender,
    start() {
      started = true;
      requestRender();
    },
    setContinuous(on) {
      continuous = on;
      if (on) requestRender();
    },
  };
}
