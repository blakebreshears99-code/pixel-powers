const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { test } = require("node:test");

const source = readFileSync(path.join(__dirname, "../src/map.js"), "utf8");
const size = 8;
const pixel = (x, y) => y * size + x;
const provinceIds = new Uint16Array(size * size);
for (const [x, y, p] of [[0, 2, 1], [4, 4, 1], [5, 4, 2], [5, 5, 3], [7, 2, 3], [4, 5, 4]])
  provinceIds[pixel(x, y)] = p;
const encode16 = values => Buffer.from(Uint16Array.from(values).buffer).toString("base64");
const runs16 = grid => encode16(Array.from(grid).flatMap(id => [id, 1]));

function startMap(renderer) {
  const patches = [], uploads = [], overlays = [];
  let owners;
  function canvas() {
    const element = { width: 0, height: 0, style: {}, setAttribute() {} };
    const makeImage = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
    const ctx = new Proxy({
      createLinearGradient: () => ({ addColorStop() {} }),
      createImageData: makeImage,
      getImageData: (x, y, w, h) => makeImage(w, h),
      putImageData: (...args) => patches.push(args),
    }, {
      get(target, key) { return target[key] ?? (() => {}); },
    });
    element.getContext = () => ctx;
    return element;
  }
  const gl = {
    canvas: canvas(),
    setFilter: () => true,
    hasTile: () => true,
    ownersStarted: () => !!owners,
    setOwners(current) { owners = current; },
    updateOwners(x, y, w, h) {
      const data = [];
      for (let row = y; row < y + h; row++) data.push(...owners.subarray(pixel(x, row), pixel(x + w, row)));
      uploads.push({ x, y, w, h, data });
    },
    setOverlay: (kind, colours) => overlays.push({ kind, colours }),
    setNations() {}, setGrid() {}, setHighlight() {}, setTile() {}, resize() {}, draw() {}, dispose() {},
  };
  const screen = canvas();
  screen.parentNode = { insertBefore() {} };
  const window = {
    WORLDMAP: {
      width: size, height: size, latTop: 90, pxPerDeg: size / 360,
      nations: [["First", "#995522"], ["Second", "#229955"], ["Third", "#552299"]],
      tiles: { w: size, h: size, rows: 1, cols: 1 },
      rle: Buffer.from(Array.from(provinceIds).flatMap(p => [p && p < 4 ? 2 : 0, 1])).toString("base64"),
    },
    innerWidth: size, innerHeight: size,
    matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {},
    PixelMapGL: renderer === "webgl" ? { create: () => gl } : undefined,
  };
  vm.runInNewContext(source, {
    window, document: { createElement: canvas },
    Image: class { complete = true; naturalWidth = size; naturalHeight = size; },
    atob, performance, requestAnimationFrame: () => 1, cancelAnimationFrame() {}, setTimeout: () => 1,
  });
  const map = window.PixelMap.start(screen);
  // The state has no representative in the half-resolution grid (samples at odd x and y).
  const coarseStates = new Uint16Array(size * size / 4);
  coarseStates[2 * (size / 2) + 2] = 2;
  map.loadStates({ stateScale: 2, stateRle: runs16(coarseStates) });
  map.loadProvinces({ scale: 1, land: 3, sea: 1, rle: runs16(provinceIds), state: encode16([1, 1, 2]) });
  return { map, patches, uploads, overlays };
}

for (const renderer of ["classic", "webgl"]) {
  test(`state transfers follow exact province pixels in the ${renderer} painter`, async () => {
    const { map, patches, uploads } = startMap(renderer);
    const controllers = [0, 1, 2, 0];
    map.setOwnerSource(p => controllers[p]);
    map.setStateOwners([[1, 1, 0]]);
    const { owner } = map.debugOwners();
    assert.equal(owner[pixel(0, 2)], 1, "disconnected edge pixel changed hands");
    assert.equal(owner[pixel(4, 4)], 1);
    assert.equal(owner[pixel(5, 4)], 2, "occupied province retains its controller");
    assert.equal(owner[pixel(5, 5)], 0, "adjacent state retains its owner");
    assert.equal(owner[pixel(4, 5)], -1, "water stays water");

    if (renderer === "webgl") {
      const upload = uploads.find(({ x, y, w, h }) => x === 0 && y <= 2 && y + h > 2 && x + w > 4);
      assert.equal(upload?.data[(2 - upload.y) * upload.w], 1);
    } else {
      await new Promise(resolve => setImmediate(resolve));
      assert.ok(patches.some(([img, x, y, dirtyX]) => dirtyX !== undefined && x === 0 && y === 1 && img.data[img.width * 4 + 3] === 255),
        "the disconnected pixel appears in a canvas patch");
    }

    controllers[1] = 0;
    map.setProvinceOwners([[1, 0, 1]]);
    assert.equal(owner[pixel(0, 2)], 0);
    assert.equal(owner[pixel(4, 4)], 0);
    assert.equal(owner[pixel(5, 4)], 2);
    map.setStateOwners(null);
    assert.equal(owner[pixel(5, 4)], 0, "a reset restores the baseline");
    map.destroy();
  });
}

test("state overlays use the province grid for construction edges", () => {
  const { map, overlays } = startMap("webgl");
  const colour = [20, 190, 100, 128];
  map.setStateOverlay(new Map([[1, colour]]));
  const { kind, colours } = overlays.at(-1);
  assert.equal(kind, "prov");
  assert.deepEqual(Array.from(colours.keys()), [1, 2]);
  assert.equal(colours.get(1), colour);
  assert.equal(colours.get(2), colour);
  map.destroy();
});
