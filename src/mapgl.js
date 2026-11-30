// GPU map painter (WebGL, used by src/map.js when available). Draws the base of the map - the painted tiles, land
// recoloured for its current owner, the map-mode colours (stripes included) and the selection highlights - in
// one fragment shader pass on a canvas under the 2D canvas, which keeps everything drawn on top (names, counters,
// arrows, pins). The per-pixel work never runs on the CPU:
// - the owner raster (current owner, 1936 owner, the painter's grain, a "changed here" bit) is a W x H texture;
//   an ownership change re-uploads only the rectangle that changed
// - the nation colours (and new governments' colours) are a 256-wide lookup texture
// - the state and province grids are uploaded once; a map mode is a small id -> colour lookup texture
// - pan and zoom are three uniforms: the projection is the 2D canvas's own (device px = map px * scale - offset)
(function () {
  const VS = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uMap, uOwn, uNat, uSG, uPG, uLut, uOvTex;
uniform vec2 uSize;      // map W, H (pixels)
uniform float uViewH;    // canvas height (device px)
uniform vec3 uCam;       // ox, oys (device px), scale (device px per map px)
uniform float uUseOv;    // 1: the whole-world overview image instead of the tiles
uniform vec2 uOvDim;
uniform float uFeather;  // fade the map's top edge into the ocean
uniform float uRecolour; // the owner texture is ready
uniform float uNatRows, uLutRows;
uniform float uOvlMode;  // 0 none, 1 state grid, 2 province grid
uniform vec2 uSGDim, uPGDim;
uniform float uSGk, uPGk; // map pixels per grid cell
uniform float uHlNation, uHlState;
uniform mat3 uFM[4];
uniform vec3 uFO[4];
uniform float uFN;
const vec3 OCEAN = vec3(24.0, 52.0, 82.0) / 255.0;
const vec3 LW = vec3(0.299, 0.587, 0.114);

float b8(float v) { return floor(v * 255.0 + 0.5); }
vec2 wrapX(vec2 p) { if (p.x < 0.0) p.x += uSize.x; if (p.x >= uSize.x) p.x -= uSize.x; return p; }
vec2 clampY(vec2 p) { p.y = clamp(p.y, 0.0, uSize.y - 1.0); return p; }
vec4 own(vec2 p) { return texture2D(uOwn, (p + 0.5) / uSize); }
float curOf(vec4 t) { return b8(t.r) + b8(t.a) * 256.0 - 2.0; }
float orgOf(vec4 t) { return b8(t.g) - 2.0; }
vec4 nat(float id, float block) {
  float hi = floor((id + 0.5) / 256.0), lo = id - hi * 256.0;
  return texture2D(uNat, vec2((lo + 0.5) / 256.0, (block * uNatRows + hi + 0.5) / (2.0 * uNatRows)));
}
vec4 lut(float id, float block) {
  float hi = floor((id + 0.5) / 256.0), lo = id - hi * 256.0;
  return texture2D(uLut, vec2((lo + 0.5) / 256.0, (block * uLutRows + hi + 0.5) / (2.0 * uLutRows)));
}
vec3 toned(vec3 c) { c *= 255.0; float g = (c.r + c.g + c.b) / 3.0; return c * 0.88 + g * 0.12; }
float gridId(sampler2D g, vec2 dim, float k, vec2 p) {
  vec4 t = texture2D(g, (floor(p / k) + 0.5) / dim);
  return b8(t.r) + b8(t.a) * 256.0;
}
vec3 filt(vec3 c) {
  for (int i = 0; i < 4; i++) { if (float(i) >= uFN) break; c = clamp(uFM[i] * c + uFO[i], 0.0, 1.0); }
  return c;
}
bool ne(float a, float b) { return abs(a - b) > 0.5; }

void main() {
  vec2 fc = vec2(gl_FragCoord.x, uViewH - gl_FragCoord.y);
  vec2 m = (fc + uCam.xy) / uCam.z;
  if (m.y < 0.0 || m.y >= uSize.y) { gl_FragColor = vec4(OCEAN, 1.0); return; }
  m.x = m.x - uSize.x * floor(m.x / uSize.x);
  vec2 p = wrapX(floor(m));
  p.y = min(p.y, uSize.y - 1.0);
  vec4 t = uUseOv > 0.5 ? texture2D(uOvTex, (floor(m * uOvDim / uSize) + 0.5) / uOvDim) : texture2D(uMap, (p + 0.5) / uSize);
  vec3 col = mix(OCEAN, filt(t.rgb), t.a);
  if (uFeather > 0.5 && m.y < 10.0) col = mix(col, OCEAN, 1.0 - m.y / 10.0);
  // land that changed hands (or took a new colour): the map painter's formula (tools/build_worldmap.py paint)
  if (uRecolour > 0.5 && t.a > 0.0) {
    vec4 ow = own(p);
    float o = curOf(ow), o0 = orgOf(ow);
    if (o >= 0.0 && o0 >= 0.0) {
      float gb = b8(ow.b);
      vec4 nc = nat(o, 1.0);
      if (gb >= 4.0 || nc.a > 0.5) {
        vec4 a1 = own(wrapX(p + vec2(1.0, 0.0))), a2 = own(wrapX(p - vec2(1.0, 0.0)));
        vec4 a3 = own(clampY(p + vec2(0.0, 1.0))), a4 = own(clampY(p - vec2(0.0, 1.0)));
        float n1 = curOf(a1), n2 = curOf(a2), n3 = curOf(a3), n4 = curOf(a4);
        float m1 = orgOf(a1), m2 = orgOf(a2), m3 = orgOf(a3), m4 = orgOf(a4);
        if (ne(o, o0) || nc.a > 0.5 || ne(n1, m1) || ne(n2, m2) || ne(n3, m3) || ne(n4, m4)) {
          float g0 = (mod(gb, 4.0) - 1.0) * 3.0;
          vec3 base0 = toned(nat(o0, 0.0).rgb);
          float lum = dot(t.rgb * 255.0, LW);
          float lum0 = dot(base0 + g0, LW);
          float k0 = lum / max(1.0, lum0);
          bool wasB = (m1 >= 0.0 && ne(m1, o0)) || (m2 >= 0.0 && ne(m2, o0)) || (m3 >= 0.0 && ne(m3, o0)) || (m4 >= 0.0 && ne(m4, o0));
          float kk;
          if (n1 == -1.0 || n2 == -1.0 || n3 == -1.0 || n4 == -1.0) kk = 0.55;
          else if ((n1 >= 0.0 && ne(n1, o)) || (n2 >= 0.0 && ne(n2, o)) || (n3 >= 0.0 && ne(n3, o)) || (n4 >= 0.0 && ne(n4, o))) kk = 0.6;
          else if (wasB) kk = 0.74;
          else if (k0 < 0.82) kk = 0.74;
          else if (k0 < 0.95) kk = 0.9;
          else kk = 1.0;
          col = filt(floor(clamp((toned(nc.rgb) + g0) * kk, 0.0, 255.0) + 0.5) / 255.0);
        }
      }
    }
  }
  // map mode: one colour per state / province, diagonal stripes of a second colour where it has one
  if (uOvlMode > 0.5) {
    bool st = uOvlMode < 1.5;
    float k = st ? uSGk : uPGk;
    float id = st ? gridId(uSG, uSGDim, k, p) : gridId(uPG, uPGDim, k, p);
    vec4 c1 = lut(id, 0.0), c2 = lut(id, 1.0);
    if (c2 != vec4(0.0)) {
      vec2 c = floor(p / k);
      float band = k >= 4.0 ? 2.0 : 4.0;
      if (mod(floor((c.x + c.y) / band), 2.0) >= 1.0) c1 = c2;
    }
    col = mix(col, c1.rgb, c1.a);
  }
  // the selected nation and the selected/hovered state: a light tint and a bright 1px edge
  if (uHlNation >= 0.0 && uRecolour > 0.5) {
    if (!ne(curOf(own(p)), uHlNation)) {
      bool edge = ne(curOf(own(wrapX(p + vec2(1.0, 0.0)))), uHlNation) || ne(curOf(own(wrapX(p - vec2(1.0, 0.0)))), uHlNation)
        || ne(curOf(own(clampY(p + vec2(0.0, 1.0)))), uHlNation) || ne(curOf(own(clampY(p - vec2(0.0, 1.0)))), uHlNation);
      col = mix(col, vec3(1.0), edge ? 235.0 / 255.0 : 34.0 / 255.0);
    }
  }
  if (uHlState > 0.0) {
    if (!ne(gridId(uSG, uSGDim, uSGk, p), uHlState)) {
      bool edge = ne(gridId(uSG, uSGDim, uSGk, wrapX(p + vec2(1.0, 0.0))), uHlState) || ne(gridId(uSG, uSGDim, uSGk, wrapX(p - vec2(1.0, 0.0))), uHlState)
        || ne(gridId(uSG, uSGDim, uSGk, clampY(p + vec2(0.0, 1.0))), uHlState) || ne(gridId(uSG, uSGDim, uSGk, clampY(p - vec2(0.0, 1.0))), uHlState);
      col = mix(col, vec3(1.0), edge ? 235.0 / 255.0 : 70.0 / 255.0);
    }
  }
  gl_FragColor = vec4(col, 1.0);
}`;

  // CSS filter functions (the Atlas look) as affine colour steps, applied in order with a clamp after each
  function parseFilter(str) {
    const ops = [];
    const re = /([a-z-]+)\(\s*([-\d.]+)(%?)\s*\)/g;
    let m;
    while ((m = re.exec(str || "")) && ops.length < 4) {
      const v = Number(m[2]) / (m[3] ? 100 : 1), name = m[1];
      let M = null, O = [0, 0, 0]; // row-major 3x3
      if (name === "sepia") { const a = 1 - Math.min(1, v); M = [0.393 + 0.607 * a, 0.769 - 0.769 * a, 0.189 - 0.189 * a, 0.349 - 0.349 * a, 0.686 + 0.314 * a, 0.168 - 0.168 * a, 0.272 - 0.272 * a, 0.534 - 0.534 * a, 0.131 + 0.869 * a]; }
      else if (name === "grayscale") { const a = 1 - Math.min(1, v); M = [0.2126 + 0.7874 * a, 0.7152 - 0.7152 * a, 0.0722 - 0.0722 * a, 0.2126 - 0.2126 * a, 0.7152 + 0.2848 * a, 0.0722 - 0.0722 * a, 0.2126 - 0.2126 * a, 0.7152 - 0.7152 * a, 0.0722 + 0.9278 * a]; }
      else if (name === "saturate") { const s = v; M = [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s, 0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s, 0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s]; }
      else if (name === "contrast") { M = [v, 0, 0, 0, v, 0, 0, 0, v]; O = [0.5 - 0.5 * v, 0.5 - 0.5 * v, 0.5 - 0.5 * v]; }
      else if (name === "brightness") { M = [v, 0, 0, 0, v, 0, 0, 0, v]; }
      else return null; // something the shader can't do
      ops.push({ M, O });
    }
    return ops;
  }

  // W, H: map size. Returns null when WebGL is unavailable or the map is too big for this GPU.
  function create(W, H) {
    const canvas = document.createElement("canvas");
    const attrs = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "default", failIfMajorPerformanceCaveat: true };
    let gl = canvas.getContext("webgl2", attrs) || canvas.getContext("webgl", attrs);
    if (!gl) return null;
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(W, H) || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 7) return null;
    const isGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;

    // what the GPU holds, kept on the CPU side by reference so a lost context can be rebuilt
    const src = { tiles: new Map(), overview: null, ovK: 1, owner: null, owner0: null, grain: null, nations: null, overrides: new Map(),
      grids: { state: null, prov: null }, overlay: null, filter: [] };
    let prog = null, U = {}, tex = {}, lost = false, ownerReady = false;
    const hl = { nation: -1, state: 0 };
    const lutBufs = {};

    function shader(type, text) {
      const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("map shader: " + gl.getShaderInfoLog(s));
      return s;
    }
    function makeTex(unit, w, h, format, data) {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (data && !ArrayBuffer.isView(data)) gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, data);
      else gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, format, gl.UNSIGNED_BYTE, data || null);
      return t;
    }
    const UNIT = { map: 0, own: 1, nat: 2, sg: 3, pg: 4, lut: 5, ov: 6 };
    const bind = (name, t) => { gl.activeTexture(gl.TEXTURE0 + UNIT[name]); gl.bindTexture(gl.TEXTURE_2D, t); };
    const empty = unit => makeTex(unit, 1, 1, gl.RGBA, new Uint8Array(4));

    // (re)build every GPU object from src
    function init() {
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("map shader: " + gl.getProgramInfoLog(p));
      prog = p; gl.useProgram(p);
      U = {};
      for (const n of ["uSize", "uViewH", "uCam", "uUseOv", "uOvDim", "uFeather", "uRecolour", "uNatRows", "uLutRows", "uOvlMode", "uSGDim", "uPGDim", "uSGk", "uPGk", "uHlNation", "uHlState", "uFM", "uFO", "uFN"])
        U[n] = gl.getUniformLocation(p, n);
      for (const [n, u] of Object.entries({ uMap: 0, uOwn: 1, uNat: 2, uSG: 3, uPG: 4, uLut: 5, uOvTex: 6 })) gl.uniform1i(gl.getUniformLocation(p, n), u);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.uniform2f(U.uSize, W, H);
      tex = {};
      tex.map = makeTex(UNIT.map, W, H, gl.RGBA, null); // tiles are written in as they load
      for (const [k, t] of src.tiles) gl.texSubImage2D(gl.TEXTURE_2D, 0, t.x, t.y, gl.RGBA, gl.UNSIGNED_BYTE, t.img);
      tex.ov = src.overview ? makeTex(UNIT.ov, 0, 0, gl.RGBA, src.overview) : empty(UNIT.ov);
      tex.own = empty(UNIT.own); ownerReady = false; ownerAlloc = false;
      if (src.owner) uploadOwners();
      tex.nat = empty(UNIT.nat); if (src.nations) uploadNations();
      tex.sg = empty(UNIT.sg); tex.pg = empty(UNIT.pg); tex.lut = empty(UNIT.lut);
      if (src.grids.state) uploadGrid("state");
      if (src.overlay) {
        if (src.overlay.kind === "prov") uploadGrid("prov");
        uploadOverlay();
      }
    }

    // ---- owners: R = current owner + 2 (low byte), G = 1936 owner + 2, B = grain + 1 (+4 where anything near
    // changed hands), A = current owner + 2 (high byte)
    function fillOwnerRect(buf32, bw, x0, y0, w, h) {
      const own = src.owner, own0 = src.owner0, grain = src.grain, CH = 4 << 16;
      for (let y = 0; y < h; y++) {
        const yy = y0 + y, row = yy * W, o32 = y * bw;
        let gb = -1, gv = 0;
        for (let x = 0; x < w; x++) {
          const xx = x0 + x, k = row + xx, c = own[k] + 2;
          if ((xx >> 1) !== gb) { gb = xx >> 1; gv = grain(xx, yy) + 1; } // the grain is one value per 2x2 block
          buf32[o32 + x] = (c & 255) | ((own0[k] + 2) << 8) | (gv << 16) | ((c >> 8) << 24);
        }
      }
      // the "changed near here" bit: each pixel whose owner differs from 1936, and its four neighbours
      const full = w === W;
      const mark = (x, y) => {
        if (full) x = (x + W) % W;
        if (x >= 0 && x < w && y >= 0 && y < h) buf32[y * bw + x] |= CH;
      };
      for (let y = -1; y <= h; y++) {
        const yy = y0 + y;
        if (yy < 0 || yy >= H) continue;
        const row = yy * W;
        for (let x = -1; x <= w; x++) {
          const xx = ((x0 + x) % W + W) % W, k = row + xx;
          if (own[k] === own0[k]) continue;
          mark(x, y); mark(x + 1, y); mark(x - 1, y); mark(x, y + 1); mark(x, y - 1);
        }
      }
    }
    // the full owner texture is built a band of rows at a time in idle moments (a few hundred ms of work on a
    // slow laptop); land recolouring switches on once it is complete. Rectangles updated meanwhile are already right.
    let buildRow = H, buildGen = 0, ownerAlloc = false;
    function uploadOwners() {
      gl.deleteTexture(tex.own);
      tex.own = makeTex(UNIT.own, W, H, gl.RGBA, null);
      ownerAlloc = true; ownerReady = false; buildRow = 0;
      const gen = ++buildGen;
      const BAND = 32, buf = new Uint32Array(W * BAND), bytes = new Uint8Array(buf.buffer);
      const step = () => {
        if (gen !== buildGen || lost) return;
        const t0 = performance.now();
        bind("own", tex.own);
        while (buildRow < H && performance.now() - t0 < 10) {
          const rows = Math.min(BAND, H - buildRow);
          fillOwnerRect(buf, W, 0, buildRow, W, rows);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, buildRow, W, rows, gl.RGBA, gl.UNSIGNED_BYTE, rows === BAND ? bytes : bytes.subarray(0, W * rows * 4));
          buildRow += rows;
        }
        if (buildRow < H) { if (window.requestIdleCallback) requestIdleCallback(step, { timeout: 50 }); else setTimeout(step, 0); return; }
        ownerReady = true;
        if (R.onOwnersReady) R.onOwnersReady();
      };
      step();
    }
    function updateOwners(x0, y0, w, h) {
      if (!ownerAlloc) return;
      // one ring more: a pixel's "changed" bit depends on its neighbours
      const xa = Math.max(0, x0 - 1), ya = Math.max(0, y0 - 1), xb = Math.min(W, x0 + w + 1), yb = Math.min(H, y0 + h + 1);
      const rw = xb - xa, rh = yb - ya, buf = new Uint32Array(rw * rh);
      fillOwnerRect(buf, rw, xa, ya, rw, rh);
      if (lost) return;
      bind("own", tex.own);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, xa, ya, rw, rh, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(buf.buffer));
      // the date line: a change at x = 0 or W - 1 also changes the other edge's neighbour bits
      if (xa === 0 && xb < W) updateEdge(W - 1, ya, rh);
      if (xb === W && xa > 0) updateEdge(0, ya, rh);
    }
    function updateEdge(x, ya, rh) {
      const buf = new Uint32Array(rh); fillOwnerRect(buf, 1, x, ya, 1, rh);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x, ya, 1, rh, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(buf.buffer));
    }

    // ---- nation colours: block 0 = the 1936 colour, block 1 = the colour now (alpha 255 = a new government's colour)
    let natRows = 1;
    function uploadNations() {
      const list = src.nations, rows = Math.max(1, Math.ceil(list.length / 256)), data = new Uint8Array(256 * rows * 2 * 4);
      const put = (i, block, hex, a) => {
        const n = parseInt(String(hex || "#888888").slice(1), 16), k = ((block * rows + (i >> 8)) * 256 + (i & 255)) * 4;
        data[k] = (n >> 16) & 255; data[k + 1] = (n >> 8) & 255; data[k + 2] = n & 255; data[k + 3] = a;
      };
      list.forEach((hex, i) => { put(i, 0, hex, 255); const o = src.overrides.get(i); put(i, 1, o || hex, o ? 255 : 0); });
      natRows = rows;
      gl.deleteTexture(tex.nat);
      tex.nat = makeTex(UNIT.nat, 256, rows * 2, gl.RGBA, data);
    }

    // ---- grids: one id per cell, LUMINANCE_ALPHA = the uint16's two bytes as they lie in memory (little-endian)
    function uploadGrid(kind) {
      const g = src.grids[kind];
      gl.deleteTexture(tex[kind === "state" ? "sg" : "pg"]);
      const t = makeTex(kind === "state" ? UNIT.sg : UNIT.pg, g.w, g.h, gl.LUMINANCE_ALPHA, new Uint8Array(g.data.buffer, g.data.byteOffset, g.w * g.h * 2));
      tex[kind === "state" ? "sg" : "pg"] = t;
      if (kind === "prov") tex.pgUploaded = true;
    }

    // ---- map mode: block 0 = fill colour per id, block 1 = stripe colour per id
    let lutRows = 1;
    function uploadOverlay() {
      const { kind, colours } = src.overlay, g = src.grids[kind];
      const rows = Math.max(1, Math.ceil((g.maxId + 1) / 256)), size = 256 * rows * 2 * 4;
      let data = lutBufs[kind];
      if (!data || data.length !== size) data = lutBufs[kind] = new Uint8Array(size); else data.fill(0);
      for (const [i, c] of colours) {
        if (!(i >= 0 && i <= g.maxId)) continue;
        const k = ((i >> 8) * 256 + (i & 255)) * 4;
        data[k] = c[0]; data[k + 1] = c[1]; data[k + 2] = c[2]; data[k + 3] = c[3];
        if (c.length >= 8) { const k2 = k + rows * 256 * 4; data[k2] = c[4]; data[k2 + 1] = c[5]; data[k2 + 2] = c[6]; data[k2 + 3] = c[7]; }
      }
      lutRows = rows;
      if (!tex.lutSize || tex.lutSize !== size) { gl.deleteTexture(tex.lut); tex.lut = makeTex(UNIT.lut, 256, rows * 2, gl.RGBA, data); tex.lutSize = size; }
      else { bind("lut", tex.lut); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, rows * 2, gl.RGBA, gl.UNSIGNED_BYTE, data); }
    }

    const R = {
      canvas, isGL2,
      get lost() { return lost; },
      ok: true,
      resize(w, h) { if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; },
      // a painted map tile (an Image) at map pixel (x, y)
      setTile(key, img, x, y) {
        if (src.tiles.has(key)) return;
        src.tiles.set(key, { img, x, y });
        if (lost) return;
        bind("map", tex.map);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, img);
      },
      hasTile: key => src.tiles.has(key),
      setOverview(img) {
        if (src.overview === img) return;
        src.overview = img;
        if (lost) return;
        gl.deleteTexture(tex.ov); tex.ov = makeTex(UNIT.ov, 0, 0, gl.RGBA, img);
      },
      // the per-pixel owners now and in 1936 (Int16Array, -1 sea, -2 ice) and grain(x, y) -> -1 | 0 | 1
      setOwners(owner, owner0, grain) { src.owner = owner; src.owner0 = owner0; src.grain = grain; if (!lost) uploadOwners(); },
      ownersStarted: () => ownerAlloc,
      ownersReady: () => ownerReady,
      onOwnersReady: null,
      updateOwners(x0, y0, w, h) { if (w > 0 && h > 0) updateOwners(x0, y0, w, h); },
      // nation colours (#rrggbb by id) and the new governments' colours (Map id -> #rrggbb)
      setNations(list, overrides) { src.nations = list; src.overrides = overrides; if (!lost) uploadNations(); },
      // kind "state" | "prov": Uint16Array of ids, w x h cells, each `k` map pixels wide
      setGrid(kind, data, w, h, k) {
        let maxId = 0; for (let i = 0; i < data.length; i++) if (data[i] > maxId) maxId = data[i];
        src.grids[kind] = { data, w, h, k, maxId };
        if (kind === "prov") tex.pgUploaded = false;
        // Full-resolution province IDs are only sampled for a map overlay.
        if (!lost && (kind === "state" || src.overlay?.kind === "prov")) uploadGrid(kind);
      },
      // Map(id -> [r, g, b, a] or [r, g, b, a, r2, g2, b2, a2]) on a grid, or null
      setOverlay(kind, colours) {
        src.overlay = colours && src.grids[kind] ? { kind, colours } : null;
        if (src.overlay && !lost) {
          if (kind === "prov" && !tex.pgUploaded) uploadGrid(kind);
          uploadOverlay();
        }
      },
      setHighlight(nation, state) { hl.nation = nation; hl.state = state; },
      // false if the filter has a function the shader doesn't know (the caller then keeps the 2D path)
      setFilter(str) { const ops = parseFilter(str === "none" ? "" : str); if (!ops) return false; src.filter = ops; return true; },
      // ox, oys: the view's top-left in device px (map px * scale); scale: device px per map px
      draw(ox, oys, scale, { overview = false, feather = false } = {}) {
        if (lost) return false;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog);
        bind("map", tex.map); bind("own", tex.own); bind("nat", tex.nat); bind("sg", tex.sg); bind("pg", tex.pg); bind("lut", tex.lut); bind("ov", tex.ov);
        gl.uniform1f(U.uViewH, canvas.height);
        gl.uniform3f(U.uCam, ox, oys, scale);
        const useOv = overview && !!src.overview;
        gl.uniform1f(U.uUseOv, useOv ? 1 : 0);
        gl.uniform2f(U.uOvDim, useOv ? src.overview.naturalWidth : 1, useOv ? src.overview.naturalHeight : 1);
        gl.uniform1f(U.uFeather, feather ? 1 : 0);
        gl.uniform1f(U.uRecolour, ownerReady && src.nations ? 1 : 0);
        gl.uniform1f(U.uNatRows, natRows);
        gl.uniform1f(U.uLutRows, lutRows);
        const ov = src.overlay;
        gl.uniform1f(U.uOvlMode, ov ? (ov.kind === "state" ? 1 : 2) : 0);
        const sg = src.grids.state, pg = src.grids.prov;
        gl.uniform2f(U.uSGDim, sg ? sg.w : 1, sg ? sg.h : 1); gl.uniform1f(U.uSGk, sg ? sg.k : 1);
        gl.uniform2f(U.uPGDim, pg ? pg.w : 1, pg ? pg.h : 1); gl.uniform1f(U.uPGk, pg ? pg.k : 1);
        gl.uniform1f(U.uHlNation, ownerReady ? hl.nation : -1);
        gl.uniform1f(U.uHlState, sg ? hl.state : 0);
        const f = src.filter, M = new Float32Array(36), O = new Float32Array(12);
        f.forEach((op, i) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M[i * 9 + c * 3 + r] = op.M[r * 3 + c]; O.set(op.O, i * 3); });
        gl.uniformMatrix3fv(U.uFM, false, M); gl.uniform3fv(U.uFO, O); gl.uniform1f(U.uFN, f.length);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
      },
      onLost: null, onRestored: null,
      // throw the GPU objects away (Options > map drawing: classic)
      dispose() {
        const ext = gl.getExtension("WEBGL_lose_context");
        R.ok = false; lost = true;
        if (ext) ext.loseContext();
        canvas.remove();
      },
    };
    canvas.addEventListener("webglcontextlost", e => {
      e.preventDefault(); lost = true; ownerReady = false; ownerAlloc = false;
      if (R.ok && R.onLost) R.onLost();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      if (!R.ok) return;
      try { lost = false; init(); } catch (err) { lost = true; console.error(err); return; }
      if (R.onRestored) R.onRestored();
    });
    try { init(); } catch (err) { console.error(err); return null; }
    return R;
  }

  window.PixelMapGL = { create, parseFilter };
})();
