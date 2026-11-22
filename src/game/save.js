// Adopted from Inkling 2 Mini's draft local/drafts/save.js (tested; see tests/save.test.js).
(function (root) {
  "use strict";
  const SAVE_VERSION = 2;

  function migrations(version, state) {
    // migrations[1]: version 1 -> version 2
    // rename state.pp to state.politicalPower
    if (version === 1) {
      const next = { ...state };
      if ('pp' in next) {
        next.politicalPower = next.pp;
        delete next.pp;
      }
      return { version: 2, state: next };
    }
    return { version, state };
  }

  const migrationsMap = { 1: migrations };

  function checkPlain(value, path) {
    if (value === undefined) {
      throw new Error(`Unsupported value at ${path}: undefined`);
    }
    if (typeof value === 'function') {
      throw new Error(`Unsupported value at ${path}: function`);
    }
    if (typeof value === 'number' && (Number.isNaN(value) || !Number.isFinite(value))) {
      throw new Error(`Unsupported value at ${path}: non-finite number`);
    }
    if (value === null || typeof value !== 'object') {
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, i) => checkPlain(item, `${path}[${i}]`));
      return;
    }
    if (Object.prototype.toString.call(value) !== '[object Object]') {
      // plain objects only; reject class instances, dates, etc.
      throw new Error(`Unsupported value at ${path}: non-plain object`);
    }
    for (const key of Object.keys(value)) {
      checkPlain(value[key], `${path}.${key}`);
    }
  }

  function serialize(state, meta) {
    if (state === null || typeof state !== 'object' || Array.isArray(state)) {
      throw new Error('state must be a plain object');
    }
    if (meta === undefined || meta === null || typeof meta !== 'object') {
      throw new Error('meta must be an object');
    }
    checkPlain(state, 'state');
    checkPlain(meta, 'meta');

    const out = {
      version: SAVE_VERSION,
      meta: JSON.parse(JSON.stringify(meta)),
      state: JSON.parse(JSON.stringify(state))
    };
    return JSON.stringify(out);
  }

  function deserialize(text) {
    if (typeof text !== 'string') {
      throw new Error('Save text must be a string');
    }
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      throw new Error('Invalid JSON: ' + err.message);
    }
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Save must be a JSON object');
    }
    const version = parsed.version;
    if (typeof version !== 'number') {
      throw new Error('Missing or invalid version');
    }
    if (version > SAVE_VERSION) {
      throw new Error(`Save version ${version} is newer than supported version ${SAVE_VERSION}`);
    }
    if (version < 1) {
      throw new Error(`Unknown version: ${version}`);
    }
    if (parsed.state === undefined || parsed.state === null || typeof parsed.state !== 'object') {
      throw new Error('Missing or invalid state');
    }

    let state = parsed.state;
    let v = version;
    while (v < SAVE_VERSION) {
      const fn = migrationsMap[v];
      if (!fn) {
        throw new Error(`Unknown version: ${v}`);
      }
      const result = fn(v, state);
      state = result.state;
      v = result.version;
    }

    return { meta: parsed.meta !== undefined ? parsed.meta : undefined, state };
  }

  const api = { serialize, deserialize, SAVE_VERSION, migrations: migrationsMap };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PPSave = api;
})(typeof window !== "undefined" ? window : globalThis);
