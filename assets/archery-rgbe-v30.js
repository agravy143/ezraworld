/* Compact Radiance RGBE loader for Poly Haven HDRIs. Uses the page's global THREE. */
(() => {
  "use strict";
  function readLine(bytes, state) {
    let s = "";
    while (state.pos < bytes.length) {
      const c = bytes[state.pos++];
      if (c === 10) break;
      if (c !== 13) s += String.fromCharCode(c);
    }
    return s;
  }
  function rgbeToFloat(r, g, b, e, out, i) {
    if (e === 0) {
      out[i] = out[i + 1] = out[i + 2] = 0;
    } else {
      const f = Math.pow(2, e - 136);
      out[i] = r * f;
      out[i + 1] = g * f;
      out[i + 2] = b * f;
    }
    out[i + 3] = 1;
  }
  function parse(buffer) {
    const bytes = new Uint8Array(buffer);
    const state = { pos: 0 };
    let line = readLine(bytes, state);
    if (!/^#\?/.test(line)) throw new Error("Not a Radiance HDR file");
    while (true) {
      line = readLine(bytes, state);
      if (!line) break;
    }
    const size = readLine(bytes, state).match(/-Y\s+(\d+)\s+\+X\s+(\d+)/);
    if (!size) throw new Error("Unsupported HDR orientation");
    const height = +size[1], width = +size[2];
    const data = new Float32Array(width * height * 4);
    const scan = new Uint8Array(width * 4);
    for (let y = 0; y < height; y++) {
      if (state.pos + 4 > bytes.length) throw new Error("Truncated HDR");
      const b0 = bytes[state.pos], b1 = bytes[state.pos + 1], b2 = bytes[state.pos + 2], b3 = bytes[state.pos + 3];
      const newRle = b0 === 2 && b1 === 2 && (b2 & 0x80) === 0 && ((b2 << 8) | b3) === width;
      if (newRle && width >= 8 && width <= 0x7fff) {
        state.pos += 4;
        for (let ch = 0; ch < 4; ch++) {
          let x = 0;
          while (x < width) {
            const code = bytes[state.pos++];
            if (code > 128) {
              const count = code - 128;
              const val = bytes[state.pos++];
              for (let i = 0; i < count; i++) scan[(x++) * 4 + ch] = val;
            } else {
              for (let i = 0; i < code; i++) scan[(x++) * 4 + ch] = bytes[state.pos++];
            }
          }
        }
      } else {
        for (let x = 0; x < width; x++) {
          scan[x * 4] = bytes[state.pos++];
          scan[x * 4 + 1] = bytes[state.pos++];
          scan[x * 4 + 2] = bytes[state.pos++];
          scan[x * 4 + 3] = bytes[state.pos++];
        }
      }
      const row = height - 1 - y;
      for (let x = 0; x < width; x++) {
        const s = x * 4, d = (row * width + x) * 4;
        rgbeToFloat(scan[s], scan[s + 1], scan[s + 2], scan[s + 3], data, d);
      }
    }
    return { width, height, data };
  }
  function load(url) {
    const T = window.THREE;
    return fetch(url).then((r) => {
      if (!r.ok) throw new Error("HDRI missing");
      return r.arrayBuffer();
    }).then((buf) => {
      const parsed = parse(buf);
      const tex = new T.DataTexture(parsed.data, parsed.width, parsed.height, T.RGBAFormat, T.FloatType);
      tex.needsUpdate = true;
      tex.minFilter = T.LinearFilter;
      tex.magFilter = T.LinearFilter;
      tex.wrapS = T.ClampToEdgeWrapping;
      tex.wrapT = T.ClampToEdgeWrapping;
      tex.mapping = T.EquirectangularReflectionMapping;
      tex.colorSpace = T.LinearSRGBColorSpace;
      tex.flipY = false;
      return tex;
    });
  }
  window.EzraRGBELoader = { load, parse };
})();
