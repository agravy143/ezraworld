/* Real-time woodland archery range for EzraWorld. Falls back silently if WebGL is missing. */
(() => {
  "use strict";
  const T = window.THREE;
  const ASSET = "assets/archery-v30/";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  const forceSafe = params.get("iosSafe") === "1";

  function webglOK() {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"));
    } catch {
      return false;
    }
  }

  function isIOS() {
    const ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function pot(n) {
    return n > 0 && (n & (n - 1)) === 0;
  }

  function capTexture(tex, maxSize) {
    if (!tex || !tex.image) return tex;
    const img = tex.image;
    const w = img.width || img.videoWidth || 0;
    const h = img.height || img.videoHeight || 0;
    if (!w || !h) return tex;
    if (w <= maxSize && h <= maxSize) {
      if (!pot(w) || !pot(h)) {
        tex.generateMipmaps = false;
        tex.minFilter = T.LinearFilter;
      }
      return tex;
    }
    const scale = Math.min(maxSize / w, maxSize / h);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    tex.image = c;
    tex.needsUpdate = true;
    if (!pot(c.width) || !pot(c.height)) {
      tex.generateMipmaps = false;
      tex.minFilter = T.LinearFilter;
    }
    return tex;
  }

  function inspectCaps(renderer) {
    const gl = renderer.getContext();
    const deviceMax = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    const maxTex = Math.max(256, Math.min(2048, forceSafe ? Math.min(1024, deviceMax) : deviceMax));
    let floatLinear = false, halfLinear = false, colorBufferHalf = false;
    if (!forceSafe) {
      try { floatLinear = !!gl.getExtension("OES_texture_float_linear"); } catch (_) {}
      try { halfLinear = !!gl.getExtension("OES_texture_half_float_linear") || !!renderer.capabilities.isWebGL2; } catch (_) {}
      try { colorBufferHalf = !!gl.getExtension("EXT_color_buffer_half_float") || !!gl.getExtension("EXT_color_buffer_float") || !!renderer.capabilities.isWebGL2; } catch (_) {}
    }
    const ios = isIOS();
    const safe = forceSafe || ios || !halfLinear || !colorBufferHalf || maxTex < 1024;
    return { maxTex, floatLinear, halfLinear, colorBufferHalf, ios, safe, forceSafe, deviceMax };
  }

  function loadTex(url, srgb, maxTex) {
    return new Promise((resolve, reject) => {
      new T.TextureLoader().load(url, (tex) => {
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
        tex.anisotropy = 4;
        tex.minFilter = T.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        capTexture(tex, maxTex);
        resolve(tex);
      }, undefined, reject);
    });
  }

  function pbr(maps, extras = {}) {
    return new T.MeshStandardMaterial({
      map: maps.diff || null,
      normalMap: maps.nor || null,
      roughnessMap: maps.rough || null,
      roughness: extras.roughness ?? 0.9,
      metalness: extras.metalness ?? 0,
      color: extras.color ?? 0xffffff,
      normalScale: extras.normalScale || new T.Vector2(0.85, 0.85),
      envMapIntensity: extras.envMapIntensity ?? 1,
      ...extras.more
    });
  }

  function grassCardTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 256;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 128, 256);
    for (let i = 0; i < 18; i++) {
      const x = 24 + Math.random() * 80;
      g.strokeStyle = i % 2 ? "rgba(168,140,78,0.9)" : "rgba(122,98,52,0.85)";
      g.lineWidth = 2.2 + Math.random() * 1.4;
      g.beginPath();
      g.moveTo(x, 250);
      g.quadraticCurveTo(x + (Math.random() - 0.5) * 18, 150, x + (Math.random() - 0.5) * 22, 40 + Math.random() * 30);
      g.stroke();
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function letterTexture(label) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#e6d3a8";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(90,70,40,0.18)";
    for (let i = 0; i < 80; i++) g.fillRect(Math.random() * 512, Math.random() * 512, 40, 2);
    g.fillStyle = "#2a2118";
    g.font = "700 280px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(label), 256, 276);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function splatMaterial(grass, leaves, dirt) {
    const mat = new T.MeshStandardMaterial({
      map: grass.diff,
      normalMap: grass.nor,
      roughnessMap: grass.rough,
      roughness: 0.94,
      metalness: 0,
      color: 0xd8c4a0
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uLeafDiff = { value: leaves.diff };
      shader.uniforms.uLeafNor = { value: leaves.nor };
      shader.uniforms.uDirtDiff = { value: dirt.diff };
      shader.uniforms.uDirtNor = { value: dirt.nor };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
varying vec3 vWorldPos;
uniform sampler2D uLeafDiff;
uniform sampler2D uLeafNor;
uniform sampler2D uDirtDiff;
uniform sampler2D uDirtNor;
float hash21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise2(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}`)
        .replace("#include <map_fragment>", `
#ifdef USE_MAP
  vec2 guv = vMapUv;
  vec4 grassC = texture2D(map, guv);
  vec4 leafC = texture2D(uLeafDiff, guv * 1.15);
  vec4 dirtC = texture2D(uDirtDiff, guv * 0.85);
  float n = noise2(vWorldPos.xz * 0.18) * 0.65 + noise2(vWorldPos.xz * 0.55) * 0.35;
  float path = 1.0 - smoothstep(1.15, 2.35, abs(vWorldPos.x) + noise2(vWorldPos.xz * 0.4) * 0.55);
  float litter = smoothstep(0.42, 0.72, n);
  vec4 texelColor = grassC;
  texelColor = mix(texelColor, leafC, litter * 0.82);
  texelColor = mix(texelColor, dirtC, path);
  diffuseColor *= texelColor;
#endif
`)
        .replace("#include <normal_fragment_maps>", `
#ifdef USE_NORMALMAP
  vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;
  vec3 leafN = texture2D(uLeafNor, vNormalMapUv * 1.15).xyz * 2.0 - 1.0;
  vec3 dirtN = texture2D(uDirtNor, vNormalMapUv * 0.85).xyz * 2.0 - 1.0;
  float n2 = noise2(vWorldPos.xz * 0.18) * 0.65 + noise2(vWorldPos.xz * 0.55) * 0.35;
  float path2 = 1.0 - smoothstep(1.15, 2.35, abs(vWorldPos.x) + noise2(vWorldPos.xz * 0.4) * 0.55);
  mapN = mix(mapN, leafN, smoothstep(0.42, 0.72, n2) * 0.82);
  mapN = mix(mapN, dirtN, path2);
  mapN.xy *= normalScale;
  normal = normalize(tbn * mapN);
#endif
`);
    };
    mat.customProgramCacheKey = () => "archery-splat-v34";
    return mat;
  }

  function applyMaps(root, maps, extras = {}) {
    root.traverse((n) => {
      if (!n.isMesh) return;
      const name = (n.material && n.material.name) || n.name || "";
      let mat;
      if (/string/i.test(name)) mat = new T.MeshStandardMaterial({ color: 0xd9d0bc, roughness: 0.35 });
      else if (/tip|metal/i.test(name)) mat = new T.MeshStandardMaterial({ color: 0xb7bdc2, metalness: 0.82, roughness: 0.28 });
      else if (/feather/i.test(name)) { mat = new T.MeshStandardMaterial({ color: 0x8a6a42, roughness: 0.72, side: T.DoubleSide }); n.userData.feather = true; }
      else if (/face|cloth/i.test(name) || n.name === "face") mat = pbr(maps.cloth, { roughness: 0.8, color: 0xf0e0bc });
      else if (/straw/i.test(name)) mat = pbr(maps.straw, { roughness: 0.88, color: 0xe4c98a });
      else if (/leather|glove|cuff|grip/i.test(name)) mat = pbr(maps.leather, { roughness: 0.62, color: 0xc4a07a });
      else mat = pbr(maps.wood, { roughness: extras.roughness ?? 0.55, color: 0xc8a57a });
      n.material = mat;
      n.castShadow = extras.castShadow !== false;
      n.receiveShadow = true;
    });
  }

  function start(host, options = {}) {
    if (!T || !webglOK()) return null;
    const canvas = document.createElement("canvas");
    canvas.id = "range3d";
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);

    let renderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas,
        antialias: !forceSafe,
        alpha: false,
        powerPreference: forceSafe ? "default" : "high-performance",
        failIfMajorPerformanceCaveat: false
      });
    } catch {
      canvas.remove();
      return null;
    }
    if (!renderer.getContext()) {
      canvas.remove();
      return null;
    }

    const caps = inspectCaps(renderer);
    const mobile = Math.min(innerWidth, innerHeight) < 820;
    const maxRatio = Math.min(devicePixelRatio || 1, caps.safe ? 1 : mobile ? 1.1 : 1.35);
    let pixelRatio = maxRatio;
    let bowLift = 0;
    let lookY = 1.05;
    let lastGear = {};
    let rig = { stringX: 0.2, stringTop: 0.28, stringMid: -0.18, stringBot: -0.64, stringZ: -0.42, nockZ: -0.22, handZ: -0.12 };
    let leatherMap = null;
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = caps.safe ? 1.22 : 1.12;
    renderer.shadowMap.enabled = !caps.safe;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    scene.fog = new T.FogExp2(0xb08958, 0.022);
    const camera = new T.PerspectiveCamera(56, 1, 0.04, 180);
    camera.position.set(0.02, 1.5, 1.05);

    const hemi = new T.HemisphereLight(0xffd7a1, 0x4a3a28, caps.safe ? 1.05 : 0.48);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xffc07a, caps.safe ? 2.35 : 2.55);
    sun.position.set(-7, 9, 5);
    sun.castShadow = !caps.safe;
    sun.shadow.mapSize.set(mobile || caps.safe ? 512 : 1024, mobile || caps.safe ? 512 : 1024);
    Object.assign(sun.shadow.camera, { near: 0.5, far: 46, left: -16, right: 16, top: 16, bottom: -16 });
    sun.shadow.bias = -0.00025;
    sun.shadow.normalBias = 0.028;
    scene.add(sun);
    const fill = new T.DirectionalLight(0xffe2b8, caps.safe ? 0.85 : 0.35);
    fill.position.set(0.3, 0.8, 1.6);
    camera.add(fill);

    const world = new T.Group();
    scene.add(world);
    const sway = [];
    const targets = [];
    const stuck = [];
    const dust = [];
    const leaves = [];
    let bowRig, bow, nocked, leftHand, rightHand, stringLine, stringGeo;
    let drawAmt = 0, drawTarget = 0, flying = null, quality = 2, frames = 0, fps = 60, last = performance.now();
    let raf = 0, ready = false, disposed = false, postOn = false;
    let pendingLabels = null, pendingSelect = -1;
    let pmrem, envRT, ground;
    let rtScene, rtBright, rtBlur, quadCam, quad, postMats;
    let contextLost = false, lostAt = 0, healthFrames = 0, envDropped = false, failedSafe = false;
    const clock = { t: 0 };
    const stats = { fps: 60, quality: 2, ready: false, webgl: true, safe: caps.safe, iosSafe: forceSafe, env: "none", contextLost: false };
    const audio = { birds: null, wind: null, started: false };

    function startAmbience() {
      if (audio.started) return;
      audio.started = true;
      const mk = (src, vol) => {
        const a = new Audio(src);
        a.loop = true;
        a.volume = vol;
        a.play().catch(() => {});
        return a;
      };
      audio.birds = mk("assets/calm-nature-birds.mp3", 0.08);
      audio.wind = mk("assets/calm-nature-wind.mp3", 0.06);
    }
    function hushAmbience(on) {
      if (audio.birds) audio.birds.volume = on ? 0.025 : 0.08;
      if (audio.wind) audio.wind.volume = on ? 0.02 : 0.06;
    }

    function makePost() {
      const w = Math.max(2, host.clientWidth), h = Math.max(2, host.clientHeight);
      const opts = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.UnsignedByteType };
      rtScene = new T.WebGLRenderTarget(w, h, opts);
      rtBright = new T.WebGLRenderTarget(Math.max(2, w >> 1), Math.max(2, h >> 1), opts);
      rtBlur = new T.WebGLRenderTarget(Math.max(2, w >> 1), Math.max(2, h >> 1), opts);
      quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const vert = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
      const bright = new T.ShaderMaterial({
        uniforms: { tDiffuse: { value: null } },
        vertexShader: vert,
        fragmentShader: "varying vec2 vUv; uniform sampler2D tDiffuse; void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.3,0.5,0.2)); gl_FragColor = vec4(c * smoothstep(0.62, 0.95, l), 1.0); }"
      });
      const blur = new T.ShaderMaterial({
        uniforms: { tDiffuse: { value: null }, dir: { value: new T.Vector2(1, 0) }, res: { value: new T.Vector2(w, h) } },
        vertexShader: vert,
        fragmentShader: "varying vec2 vUv; uniform sampler2D tDiffuse; uniform vec2 dir; uniform vec2 res; void main(){ vec2 px = dir / res; vec3 c = texture2D(tDiffuse, vUv).rgb * 0.4; c += texture2D(tDiffuse, vUv + px * 1.5).rgb * 0.3; c += texture2D(tDiffuse, vUv - px * 1.5).rgb * 0.3; gl_FragColor = vec4(c, 1.0); }"
      });
      const comp = new T.ShaderMaterial({
        uniforms: { tDiffuse: { value: null }, tBloom: { value: null }, bloom: { value: 0.22 } },
        vertexShader: vert,
        fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform sampler2D tBloom; uniform float bloom;
void main(){
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  c += texture2D(tBloom, vUv).rgb * bloom;
  c *= vec3(1.06, 0.98, 0.88);
  float vig = smoothstep(0.95, 0.28, length(vUv - 0.5));
  c *= mix(0.84, 1.0, vig);
  gl_FragColor = vec4(c, 1.0);
}`
      });
      quad = new T.Mesh(new T.PlaneGeometry(2, 2), bright);
      postMats = { bright, blur, comp };
    }

    function resize() {
      const w = host.clientWidth || 320, h = host.clientHeight || 240;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.fov = camera.aspect < 0.8 ? 66 : 54;
      camera.updateProjectionMatrix();
      lookY = camera.aspect < 0.8 ? 0.28 : camera.aspect < 1.05 ? 0.92 : 1.05;
      placeRig();
      if (rtScene) {
        rtScene.setSize(w, h);
        rtBright.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
        rtBlur.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
      }
    }
    resize();

    function placeOverlay() {
      const nodes = options.targetNodes || [];
      const rect = host.getBoundingClientRect();
      targets.forEach((tg, i) => {
        const btn = nodes[i];
        if (!btn) return;
        const p = tg.userData.hit.clone();
        tg.localToWorld(p);
        p.project(camera);
        const x = (p.x * 0.5 + 0.5) * rect.width;
        const y = (-p.y * 0.5 + 0.5) * rect.height;
        const dist = camera.position.distanceTo(tg.position);
        const size = Math.max(78, Math.min(170, 1100 / dist));
        btn.style.left = x - size / 2 + "px";
        btn.style.top = y - size / 2 + "px";
        btn.style.width = size + "px";
        btn.style.height = size + "px";
      });
    }

    function renderFrame() {
      if (!postOn || !rtScene) {
        renderer.render(scene, camera);
        return;
      }
      renderer.setRenderTarget(rtScene);
      renderer.render(scene, camera);
      postMats.bright.uniforms.tDiffuse.value = rtScene.texture;
      quad.material = postMats.bright;
      renderer.setRenderTarget(rtBright);
      renderer.render(quad, quadCam);
      postMats.blur.uniforms.tDiffuse.value = rtBright.texture;
      postMats.blur.uniforms.dir.value.set(1, 0);
      quad.material = postMats.blur;
      renderer.setRenderTarget(rtBlur);
      renderer.render(quad, quadCam);
      postMats.blur.uniforms.tDiffuse.value = rtBlur.texture;
      postMats.blur.uniforms.dir.value.set(0, 1);
      renderer.setRenderTarget(rtBright);
      renderer.render(quad, quadCam);
      postMats.comp.uniforms.tDiffuse.value = rtScene.texture;
      postMats.comp.uniforms.tBloom.value = rtBright.texture;
      quad.material = postMats.comp;
      renderer.setRenderTarget(null);
      renderer.render(quad, quadCam);
    }

    function dropEnvironment() {
      envDropped = true;
      scene.environment = null;
      stats.env = scene.background && scene.background.isTexture ? "ldr-sky" : "lights";
      hemi.intensity = 1.12;
      sun.intensity = 2.45;
      fill.intensity = 0.9;
      scene.traverse((n) => {
        if (!n.isMesh || !n.material) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          if ("envMap" in m) m.envMap = null;
          if ("envMapIntensity" in m) m.envMapIntensity = 0;
          m.needsUpdate = true;
        });
      });
    }

    function sampleGroundLuma() {
      try {
        const gl = renderer.getContext();
        const w = renderer.domElement.width, h = renderer.domElement.height;
        if (!w || !h) return 0;
        const buf = new Uint8Array(4);
        const pts = [[0.50, 0.28], [0.32, 0.24], [0.68, 0.24], [0.50, 0.18], [0.50, 0.36]];
        let sum = 0;
        for (const [x, y] of pts) {
          gl.readPixels(Math.floor(x * (w - 1)), Math.floor(y * (h - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf);
          sum += 0.2126 * buf[0] + 0.7152 * buf[1] + 0.0722 * buf[2];
        }
        return sum / pts.length;
      } catch {
        return 255;
      }
    }

    function markTexturesDirty() {
      scene.traverse((n) => {
        if (!n.isMesh || !n.material) return;
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => {
          ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap"].forEach((k) => {
            if (m[k]) m[k].needsUpdate = true;
          });
          m.needsUpdate = true;
        });
      });
      if (scene.background && scene.background.isTexture) scene.background.needsUpdate = true;
      if (scene.environment && scene.environment.isTexture) scene.environment.needsUpdate = true;
    }

    function failTo2D(reason) {
      if (failedSafe || disposed) return;
      failedSafe = true;
      console.warn("Archery 3D fallback", reason);
      options.onError?.(reason);
    }

    async function boot() {
      const names = {
        grass: "sparse_grass",
        dry: "withered_grass",
        leaves: "leaves_forest_ground",
        floor: "forest_floor",
        dirt: "stony_dirt_path",
        straw: "thatch_roof_angled",
        wood: "oak_wood_planks",
        leather: "brown_leather",
        cloth: "fabric_leather_02"
      };
      const maps = {};
      await Promise.all(Object.entries(names).map(async ([k, name]) => {
        const [diff, nor, rough] = await Promise.all([
          loadTex(ASSET + "tex/" + name + "_diff.webp", true, caps.maxTex),
          loadTex(ASSET + "tex/" + name + "_nor.webp", false, caps.maxTex),
          loadTex(ASSET + "tex/" + name + "_rough.webp", false, caps.maxTex)
        ]);
        const repeat = ["grass", "dry", "leaves", "floor", "dirt"].includes(k) ? 14 : 2;
        for (const t of [diff, nor, rough]) t.repeat.set(repeat, repeat);
        maps[k] = { diff, nor, rough };
        if (k === "leather") leatherMap = diff;
      }));

      const groundMat = splatMaterial(maps.grass, maps.leaves, maps.dirt);
      ground = new T.Mesh(new T.PlaneGeometry(80, 80, 1, 1), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = !caps.safe;
      world.add(ground);

      const loader = new window.EzraGLTFLoader();
      const loadModel = (file) => loader.loadAsync(ASSET + "models/" + file).then((g) => g.scene);
      const [pine, fir, tree, shrub, rock, stump, bowSrc, arrowSrc, gloveSrc, paperSrc, deerSrc, turkeySrc] = await Promise.all([
        loadModel("pine_sapling.glb"),
        loadModel("fir_sapling.glb"),
        loadModel("island_tree.glb"),
        loadModel("shrub.glb"),
        loadModel("rock.glb"),
        loadModel("stump.glb"),
        loadModel("recurve_bow.glb"),
        loadModel("arrow.glb"),
        loadModel("glove_arm.glb"),
        loadModel("paper_target.glb"),
        loadModel("foam_deer.glb"),
        loadModel("foam_turkey.glb")
      ]);

      const keepTargetMaps = (root) => {
        root.traverse((n) => {
          if (!n.isMesh) return;
          n.castShadow = !caps.safe;
          n.receiveShadow = true;
          const mats = Array.isArray(n.material) ? n.material : [n.material];
          mats.forEach((m) => {
            if (!m) return;
            ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap"].forEach((k) => {
              if (m[k]) capTexture(m[k], caps.maxTex);
            });
            if (m.map) m.map.colorSpace = T.SRGBColorSpace;
            if ("metalness" in m) m.metalness = Math.min(m.metalness || 0, 0.08);
            if ("roughness" in m) m.roughness = Math.max(m.roughness || 0.7, 0.62);
            m.needsUpdate = true;
          });
        });
      };
      const depths = [-7.15, -7.05, -7.2];
      const xs = [-2.05, 0.02, 2.12];
      const kinds = [
        { kind: "paper", src: paperSrc, scale: 1.42, plaque: 0.24, hitY: 1.28, hitZ: 0.34, plaqueY: 2.02 },
        { kind: "deer", src: deerSrc, scale: 1.68, plaque: 0.18, hitY: 0.98, hitZ: 0.28, plaqueY: 1.92 },
        { kind: "turkey", src: turkeySrc, scale: 1.82, plaque: 0.16, hitY: 0.78, hitZ: 0.28, plaqueY: 1.42 }
      ];
      for (let i = 0; i < 3; i++) {
        const spec = kinds[i];
        const tg = spec.src.clone(true);
        keepTargetMaps(tg);
        tg.position.set(xs[i], 0, depths[i]);
        tg.scale.setScalar(spec.scale);
        tg.userData.kind = spec.kind;
        const plaque = new T.Mesh(new T.CircleGeometry(spec.plaque, 28), new T.MeshBasicMaterial({ color: 0xffffff }));
        plaque.position.set(0.02, spec.plaqueY, spec.hitZ);
        tg.add(plaque);
        const ring = new T.Mesh(new T.TorusGeometry(spec.plaque + 0.16, 0.018, 8, 32), new T.MeshStandardMaterial({ color: 0xe6d3a4, roughness: 0.5, emissive: 0x000000 }));
        ring.position.set(0.02, spec.hitY, spec.hitZ + 0.02);
        ring.visible = false;
        tg.add(ring);
        const shadow = new T.Mesh(new T.CircleGeometry(spec.kind === "paper" ? 0.7 : 0.85, 20), new T.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: 0.28, depthWrite: false }));
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.set(0, 0.02, 0.05);
        tg.add(shadow);
        tg.userData.plaque = plaque;
        tg.userData.ring = ring;
        tg.userData.hit = new T.Vector3(0.02, spec.hitY, spec.hitZ);
        world.add(tg);
        targets.push(tg);
      }

      const prep = (src, scale) => {
        const o = src.clone(true);
        o.scale.setScalar(scale);
        o.traverse((n) => {
          if (n.isMesh) {
            n.castShadow = !caps.safe;
            n.receiveShadow = !caps.safe;
            if (n.material) {
              const mats = Array.isArray(n.material) ? n.material : [n.material];
              mats.forEach((m) => {
                ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap"].forEach((k) => {
                  if (m[k]) capTexture(m[k], caps.maxTex);
                });
                if (m.map) m.map.colorSpace = T.SRGBColorSpace;
                if (m.transparent || (m.alphaTest && m.alphaTest > 0) || /twig|leaf|needle|branch/i.test(m.name || "")) {
                  m.transparent = true;
                  m.alphaTest = Math.max(m.alphaTest || 0, 0.4);
                  m.side = T.DoubleSide;
                }
              });
            }
          }
        });
        return o;
      };
      const plant = (src, scale, x, z, ry = 0) => {
        const o = prep(src, scale);
        o.position.set(x, 0, z);
        o.rotation.y = ry;
        world.add(o);
        sway.push({ obj: o, phase: Math.random() * 6.28, amp: 0.01 + Math.random() * 0.016 });
        return o;
      };
      plant(tree, 2.5, -10.2, -20, 0.4);
      plant(tree, 2.2, 10.6, -22, -0.6);
      plant(tree, 2.7, 8.8, -32, 0.2);
      plant(pine, 4.8, -7.0, -16, 0.3);
      plant(fir, 5.0, 7.2, -17, -0.4);
      plant(pine, 5.2, -9.2, -26, 1.4);
      plant(fir, 4.8, 9.4, -27, 0.8);
      plant(shrub, 1.15, -6.4, -12.5, 0.5);
      plant(shrub, 1.05, 6.6, -13.2, -0.7);
      plant(stump, 1.05, -5.8, -14.2, 0.4);

      const rockMesh = prep(rock, 1);
      for (let i = 0; i < 14; i++) {
        const r = rockMesh.clone(true);
        const s = 1.6 + Math.random() * 2.4;
        r.scale.setScalar(s);
        r.position.set((Math.random() - 0.5) * 12, 0, -2 - Math.random() * 16);
        r.rotation.y = Math.random() * 6;
        world.add(r);
      }
      const rootMat = pbr(maps.wood, { roughness: 0.8, color: 0x6a4a30 });
      for (let i = 0; i < 8; i++) {
        const root = new T.Mesh(new T.CylinderGeometry(0.03, 0.05, 0.7 + Math.random() * 0.5, 6), rootMat);
        root.rotation.z = Math.PI / 2 + (Math.random() - 0.5) * 0.4;
        root.position.set((Math.random() - 0.5) * 8, 0.03, -1.5 - Math.random() * 8);
        root.castShadow = !caps.safe;
        world.add(root);
      }

      const card = grassCardTexture();
      const grassMat = new T.MeshStandardMaterial({ map: card, transparent: true, alphaTest: 0.25, side: T.DoubleSide, roughness: 0.9, color: 0xcbb98a });
      const blade = new T.PlaneGeometry(0.28, 0.42);
      blade.translate(0, 0.21, 0);
      const grassCount = mobile || caps.safe ? 90 : 160;
      const grass = new T.InstancedMesh(blade, grassMat, grassCount);
      const dummy = new T.Object3D();
      for (let i = 0; i < grassCount; i++) {
        dummy.position.set((Math.random() - 0.5) * 10, 0, 0.4 - Math.random() * 9);
        dummy.rotation.y = Math.random() * Math.PI;
        dummy.scale.setScalar(0.45 + Math.random() * 0.45);
        dummy.updateMatrix();
        grass.setMatrixAt(i, dummy.matrix);
      }
      world.add(grass);

      const leafGeo = new T.PlaneGeometry(0.11, 0.07);
      const leafMat = new T.MeshStandardMaterial({ map: maps.leaves.diff, side: T.DoubleSide, roughness: 0.85, color: 0xd8b48a });
      const leafCount = mobile || caps.safe ? 70 : 120;
      const leafMesh = new T.InstancedMesh(leafGeo, leafMat, leafCount);
      for (let i = 0; i < leafCount; i++) {
        dummy.position.set((Math.random() - 0.5) * 9, 0.012, 0.6 - Math.random() * 8);
        dummy.rotation.set(-Math.PI / 2, 0, Math.random() * 6);
        dummy.scale.setScalar(0.7 + Math.random());
        dummy.updateMatrix();
        leafMesh.setMatrixAt(i, dummy.matrix);
      }
      world.add(leafMesh);

      try {
        const hdrMode = caps.safe ? "ldr" : "half";
        const hdr = await window.EzraRGBELoader.load(ASSET + "hdri/autumn_forest_04_1k.hdr", { mode: hdrMode, maxSize: caps.maxTex });
        scene.background = hdr;
        scene.backgroundRotation = new T.Euler(0, 1.15, 0);
        hdr.mapping = T.EquirectangularReflectionMapping;
        if (!caps.safe) {
          try {
            pmrem = new T.PMREMGenerator(renderer);
            envRT = pmrem.fromEquirectangular(hdr);
            scene.environment = envRT.texture;
            scene.environmentRotation = new T.Euler(0, 1.15, 0);
            stats.env = "pmrem";
          } catch (pmremErr) {
            console.warn("PMREM failed, using direct lights", pmremErr);
            dropEnvironment();
          }
        } else {
          dropEnvironment();
        }
      } catch (err) {
        scene.background = new T.Color(0x8a7358);
        dropEnvironment();
      }

      bowRig = new T.Group();
      camera.add(bowRig);
      scene.add(camera);
      bow = bowSrc.clone(true);
      applyMaps(bow, maps, { castShadow: false });
      bow.traverse((n) => { if (n.isMesh && /string/i.test(n.name)) n.visible = false; });
      bow.rotation.set(0.02, 0.55, 0.04);
      bowRig.add(bow);
      stringGeo = new T.BufferGeometry().setFromPoints([new T.Vector3(0.2, 0.28, -0.42), new T.Vector3(0.2, -0.18, -0.4), new T.Vector3(0.2, -0.64, -0.42)]);
      stringLine = new T.Line(stringGeo, new T.LineBasicMaterial({ color: 0xe8dfcc }));
      bowRig.add(stringLine);

      nocked = arrowSrc.clone(true);
      applyMaps(nocked, maps, { castShadow: false });
      nocked.rotation.set(0, 0, 0);
      bowRig.add(nocked);
      world.userData.arrowSrc = arrowSrc;

      leftHand = gloveSrc.clone(true);
      applyMaps(leftHand, maps, { castShadow: false });
      leftHand.rotation.set(0.15, 0.7, 0.05);
      bowRig.add(leftHand);
      rightHand = gloveSrc.clone(true);
      applyMaps(rightHand, maps, { castShadow: false });
      rightHand.rotation.set(0.1, -0.5, -0.15);
      bowRig.add(rightHand);
      placeRig();
      api.setGear(options.equipped || {});

      const fallGeo = new T.PlaneGeometry(0.1, 0.07);
      const fallColors = [0xb56a32, 0xc4923a, 0x8a4e28, 0xa85a34];
      for (let i = 0; i < (reduce ? 8 : 22); i++) {
        const m = new T.Mesh(fallGeo, new T.MeshStandardMaterial({ color: fallColors[i % 4], side: T.DoubleSide, roughness: 0.8 }));
        m.position.set((Math.random() - 0.5) * 16, 1 + Math.random() * 5, -4 - Math.random() * 22);
        m.userData.spin = Math.random() * 2;
        world.add(m);
        leaves.push(m);
      }

      if (postOn) makePost();
      resize();
      ready = true;
      stats.ready = true;
      if (pendingLabels) api.setLabels(pendingLabels);
      api.select(pendingSelect);
      options.onReady?.();
    }

    function placeRig() {
      if (!bow || !leftHand || !rightHand || !nocked) return;
      const portrait = camera.aspect < 0.8;
      const compact = camera.aspect < 1.05;
      if (portrait) {
        bowLift = 0.22;
        bow.scale.setScalar(0.36);
        bow.position.set(0.28, -0.22, -0.62);
        leftHand.scale.setScalar(0.56);
        leftHand.position.set(0.26, -0.24, -0.60);
        rightHand.scale.set(-0.56, 0.56, 0.56);
        rightHand.position.set(0.32, -0.26, -0.26);
        nocked.scale.setScalar(0.62);
        nocked.position.set(0.22, -0.18, -0.28);
        rig = { stringX: 0.22, stringTop: 0.10, stringMid: -0.18, stringBot: -0.46, stringZ: -0.46, nockZ: -0.28, handZ: -0.16 };
      } else if (compact) {
        bowLift = 0.12;
        bow.scale.setScalar(0.38);
        bow.position.set(0.38, -0.24, -0.62);
        leftHand.scale.setScalar(0.58);
        leftHand.position.set(0.36, -0.26, -0.60);
        rightHand.scale.set(-0.58, 0.58, 0.58);
        rightHand.position.set(0.42, -0.28, -0.26);
        nocked.scale.setScalar(0.66);
        nocked.position.set(0.32, -0.20, -0.28);
        rig = { stringX: 0.32, stringTop: 0.08, stringMid: -0.20, stringBot: -0.50, stringZ: -0.46, nockZ: -0.28, handZ: -0.16 };
      } else {
        bowLift = 0.0;
        bow.scale.setScalar(0.38);
        bow.position.set(0.46, -0.30, -0.62);
        leftHand.scale.setScalar(0.58);
        leftHand.position.set(0.44, -0.32, -0.60);
        rightHand.scale.set(-0.58, 0.58, 0.58);
        rightHand.position.set(0.50, -0.34, -0.26);
        nocked.scale.setScalar(0.64);
        nocked.position.set(0.40, -0.26, -0.28);
        rig = { stringX: 0.40, stringTop: 0.02, stringMid: -0.26, stringBot: -0.56, stringZ: -0.46, nockZ: -0.28, handZ: -0.16 };
      }
      setString(drawAmt || 0);
      if (bowRig && bowRig.getObjectByName("range-gear")) api.setGear(lastGear);
    }

    function setString(amount) {
      if (!stringGeo) return;
      const pull = rig.stringZ + amount * 0.22;
      stringGeo.setFromPoints([
        new T.Vector3(rig.stringX, rig.stringTop, rig.stringZ),
        new T.Vector3(rig.stringX, rig.stringMid, pull),
        new T.Vector3(rig.stringX, rig.stringBot, rig.stringZ)
      ]);
      stringGeo.attributes.position.needsUpdate = true;
      if (nocked) {
        nocked.visible = !flying;
        nocked.position.z = rig.nockZ + amount * 0.2;
      }
      if (rightHand) rightHand.position.z = rig.handZ + amount * 0.2;
    }

    function burst(at) {
      const geo = new T.BufferGeometry();
      const n = 16;
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        arr[i * 3] = at.x + (Math.random() - 0.5) * 0.08;
        arr[i * 3 + 1] = at.y + (Math.random() - 0.5) * 0.08;
        arr[i * 3 + 2] = at.z + (Math.random() - 0.5) * 0.08;
      }
      geo.setAttribute("position", new T.BufferAttribute(arr, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xcbb892, size: 0.045, transparent: true, opacity: 0.9, depthWrite: false }));
      world.add(pts);
      dust.push({ pts, life: 0.45, vel: Array.from({ length: n }, () => new T.Vector3((Math.random() - 0.5) * 0.8, Math.random() * 0.6, (Math.random() - 0.5) * 0.8)) });
    }

    function thunk() {
      try {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        const ctx = thunk.ctx || (thunk.ctx = new C());
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(140, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.12);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
        o.connect(g).connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.18);
      } catch (_) {}
    }

    function shoot(index) {
      if (!ready || flying || index < 0 || !targets[index] || !world.userData.arrowSrc) return Promise.resolve(false);
      const arrow = world.userData.arrowSrc.clone(true);
      applyMaps(arrow, {
        wood: { diff: null, nor: null, rough: null },
        leather: { diff: null, nor: null, rough: null },
        cloth: { diff: null, nor: null, rough: null },
        straw: { diff: null, nor: null, rough: null }
      }, { castShadow: !caps.safe });
      arrow.traverse((n) => {
        if (!n.isMesh) return;
        const name = (n.material && n.material.name) || n.name || "";
        if (/tip/i.test(name) || n.material.metalness > 0.5) n.material = new T.MeshStandardMaterial({ color: 0xb7bdc2, metalness: 0.82, roughness: 0.28 });
        else if (/feather/i.test(name) || n.material.side === T.DoubleSide) n.material = new T.MeshStandardMaterial({ color: 0x8a6a42, roughness: 0.72, side: T.DoubleSide });
        else n.material = new T.MeshStandardMaterial({ color: 0x8a6238, roughness: 0.5 });
      });
      const start = new T.Vector3();
      nocked.getWorldPosition(start);
      arrow.position.copy(start);
      arrow.scale.setScalar(1.6);
      scene.add(arrow);
      nocked.visible = false;
      const dest = targets[index].userData.hit.clone();
      targets[index].localToWorld(dest);
      const dist = start.distanceTo(dest);
      const duration = reduce ? 0.05 : Math.min(1.35, 0.7 + dist * 0.03);
      flying = { arrow, start, dest, t: 0, duration, index };
      stats.shot = { dist, duration, start: start.toArray(), dest: dest.toArray() };
      drawTarget = 0;
      return new Promise((resolve) => { flying.resolve = resolve; });
    }

    function tick(now) {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      if (contextLost) {
        if (lostAt && now - lostAt > 2500) failTo2D("webgl context lost");
        return;
      }
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      clock.t += dt;
      frames++;
      if (frames >= 20) {
        fps = 20 / Math.max(0.001, clock.sample || 0.33);
        stats.fps = Math.round(fps);
        clock.sample = 0;
        frames = 0;
        if (fps < 28 && quality > 0) {
          quality--;
          pixelRatio = Math.max(0.7, pixelRatio - 0.2);
          renderer.setPixelRatio(pixelRatio);
          sun.shadow.mapSize.set(512, 512);
          if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
          postOn = false;
        } else if (fps > 52 && quality < 2) {
          quality++;
          pixelRatio = Math.min(maxRatio, pixelRatio + 0.1);
          renderer.setPixelRatio(pixelRatio);
          if (!mobile && !caps.safe && quality >= 2) {
            if (!rtScene) makePost();
            postOn = true;
          }
        }
        stats.quality = quality;
      } else {
        clock.sample = (clock.sample || 0) + dt;
      }

      drawAmt += (drawTarget - drawAmt) * Math.min(1, dt * 8);
      setString(drawAmt);

      const breath = reduce ? 0 : Math.sin(clock.t * 1.15) * 0.01;
      const swayCam = reduce ? 0 : Math.sin(clock.t * 0.7) * 0.005;
      camera.position.y = 1.5 + breath;
      camera.lookAt(swayCam * 2, lookY + breath, -8.2);
      if (bowRig) bowRig.position.y = bowLift;
      if (!reduce) {
        if (bowRig) {
          const tension = drawAmt * 0.01;
          bowRig.position.x = Math.sin(clock.t * 2.1) * (0.003 + tension);
          bowRig.position.y = bowLift + Math.cos(clock.t * 1.7) * (0.003 + tension);
        }
        for (const s of sway) {
          s.obj.rotation.z = Math.sin(clock.t * 0.8 + s.phase) * s.amp;
        }
        for (const leaf of leaves) {
          leaf.position.y -= dt * (0.25 + leaf.userData.spin * 0.1);
          leaf.position.x += Math.sin(clock.t + leaf.userData.spin) * dt * 0.25;
          leaf.rotation.x += dt * 0.8;
          if (leaf.position.y < 0.05) {
            leaf.position.y = 3.5 + Math.random() * 2;
            leaf.position.z = -4 - Math.random() * 22;
          }
        }
      }

      if (flying) {
        flying.t += dt;
        const p = Math.min(1, flying.t / flying.duration);
        stats.flyP = p;
        stats.flyT = flying.t;
        const x = flying.start.x + (flying.dest.x - flying.start.x) * p;
        const z = flying.start.z + (flying.dest.z - flying.start.z) * p;
        const yLin = flying.start.y + (flying.dest.y - flying.start.y) * p;
        const y = yLin + Math.sin(Math.PI * p) * (0.55 + flying.duration * 0.35);
        flying.arrow.position.set(x, y, z);
        const nextP = Math.min(1, p + 0.02);
        const nx = flying.start.x + (flying.dest.x - flying.start.x) * nextP;
        const nz = flying.start.z + (flying.dest.z - flying.start.z) * nextP;
        const ny = flying.start.y + (flying.dest.y - flying.start.y) * nextP + Math.sin(Math.PI * nextP) * (0.55 + flying.duration * 0.35);
        flying.arrow.lookAt(nx, ny, nz);
        if (p >= 1) {
          const tg = targets[flying.index];
          tg.attach(flying.arrow);
          const hit = tg.userData.hit || new T.Vector3(0.08, 0.9, 0.22);
          flying.arrow.position.set(hit.x + 0.04, hit.y + 0.02, hit.z + 0.18);
          flying.arrow.rotation.set(-0.25, Math.PI, 0.35);
          flying.arrow.scale.setScalar(1.35);
          stuck.push({ arrow: flying.arrow, t: 0 });
          const wp = new T.Vector3();
          flying.arrow.getWorldPosition(wp);
          stats.stuck = { parent: flying.arrow.parent && flying.arrow.parent.type, world: wp.toArray(), visible: flying.arrow.visible };
          burst(flying.dest);
          thunk();
          const done = flying.resolve;
          flying = null;
          drawAmt = 0;
          if (nocked) nocked.visible = true;
          done?.(true);
        }
      }
      for (const s of stuck) {
        s.t += dt;
        const w = Math.sin(s.t * 18) * Math.exp(-s.t * 4) * 0.1;
        s.arrow.rotation.x = -0.12 + w;
      }
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.life -= dt;
        const attr = d.pts.geometry.getAttribute("position");
        for (let k = 0; k < attr.count; k++) {
          attr.array[k * 3] += d.vel[k].x * dt;
          attr.array[k * 3 + 1] += d.vel[k].y * dt;
          attr.array[k * 3 + 2] += d.vel[k].z * dt;
          d.vel[k].y -= dt * 1.4;
        }
        attr.needsUpdate = true;
        d.pts.material.opacity = Math.max(0, d.life * 2);
        if (d.life <= 0) {
          world.remove(d.pts);
          d.pts.geometry.dispose();
          dust.splice(i, 1);
        }
      }

      renderFrame();
      placeOverlay();

      if (ready && healthFrames < 36) {
        healthFrames++;
        if (healthFrames === 8 || healthFrames === 20 || healthFrames === 35) {
          const luma = sampleGroundLuma();
          stats.groundLuma = Math.round(luma);
          if (luma < 18) {
            if (!envDropped && scene.environment) dropEnvironment();
            else if (healthFrames >= 20) failTo2D("scene stayed too dark");
          }
        }
      }
    }

    const api = {
      stats,
      startAmbience,
      hushAmbience,
      setLabels(labels) {
        pendingLabels = labels.slice();
        labels.forEach((label, i) => {
          const tg = targets[i];
          if (!tg) return;
          const tex = letterTexture(label);
          if (tg.userData.plaque.material.map) tg.userData.plaque.material.map.dispose();
          tg.userData.plaque.material.map = tex;
          tg.userData.plaque.material.needsUpdate = true;
        });
      },
      select(index) {
        pendingSelect = index;
        targets.forEach((tg, i) => {
          tg.userData.ring.visible = i === index;
          tg.userData.ring.material.emissive.setHex(i === index ? 0x665522 : 0x000000);
        });
      },
      setDraw(amount) { drawTarget = Math.max(0, Math.min(1, amount)); },
      get draw() { return drawAmt; },
      setGear(eq) {
        eq = eq || {};
        lastGear = eq;
        if (!bowRig) return;
        const old = bowRig.getObjectByName("range-gear");
        if (old) bowRig.remove(old);
        const group = new T.Group();
        group.name = "range-gear";
        bowRig.add(group);
        if (bow) {
          bow.traverse((n) => {
            if (!n.isMesh || !n.material) return;
            const mats = Array.isArray(n.material) ? n.material : [n.material];
            mats.forEach((m) => {
              if (!m.color) return;
              if (eq.bow) m.color.setHex(/string/i.test(n.name) ? 0xd9d0bc : 0x6b3f24);
              else m.color.setHex(/string/i.test(n.name) ? 0xd9d0bc : 0xc8a57a);
            });
          });
        }
        if (nocked) {
          nocked.traverse((n) => {
            if (!n.isMesh || !n.material) return;
            const name = (n.material && n.material.name) || n.name || "";
            if (n.userData.feather || /feather/i.test(name) || /feather/i.test(n.name || "")) {
              n.material = n.material.clone();
              n.material.color.setHex(eq.arrows ? 0xc45b78 : 0x8a6a42);
            }
          });
        }
        const camoTex = (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 64;
          const g = c.getContext("2d");
          g.fillStyle = "#4c5d3b";
          g.fillRect(0, 0, 64, 64);
          for (let i = 0; i < 36; i++) {
            g.fillStyle = ["#586044", "#293c32", "#a39770", "#756345"][i % 4];
            g.beginPath();
            g.ellipse((i * 17) % 64, (i * 29) % 64, 7, 4, i, 0, Math.PI * 2);
            g.fill();
          }
          const tex = new T.CanvasTexture(c);
          tex.colorSpace = T.SRGBColorSpace;
          return tex;
        })();
        const paintHands = (root, camoOn) => {
          if (!root) return;
          root.traverse((n) => {
            if (!n.isMesh || !n.material) return;
            const mats = Array.isArray(n.material) ? n.material : [n.material];
            mats.forEach((m) => {
              if (camoOn) {
                m.map = camoTex;
                if (m.color) m.color.setHex(0xffffff);
              } else {
                m.map = leatherMap;
                if (m.color) m.color.setHex(0xc4a07a);
              }
              m.needsUpdate = true;
            });
          });
        };
        paintHands(leftHand, !!eq.camo);
        paintHands(rightHand, !!eq.camo);
        const portrait = camera.aspect < 0.8;
        const compact = camera.aspect < 1.05;
        if (eq.camo) {
          const sleeveMat = new T.MeshStandardMaterial({ map: camoTex, roughness: 0.86 });
          const sleeve = new T.Mesh(new T.CapsuleGeometry(0.022, 0.08, 4, 12), sleeveMat);
          sleeve.position.set(portrait ? 0.32 : 0.42, portrait ? -0.26 : -0.28, -0.56);
          sleeve.rotation.set(0.7, 0.15, 0.2);
          sleeve.scale.setScalar(portrait ? 0.85 : 1);
          group.add(sleeve);
          const cuff = new T.Mesh(new T.TorusGeometry(0.024, 0.006, 8, 16), new T.MeshStandardMaterial({ color: 0x2f3a28, roughness: 0.8 }));
          cuff.position.set(portrait ? 0.31 : 0.41, portrait ? -0.22 : -0.24, -0.58);
          cuff.rotation.x = 1.15;
          group.add(cuff);
        }
        if (eq.arrows) {
          const pack = new T.Group();
          pack.position.set(portrait ? -0.04 : compact ? -0.08 : -0.30, portrait ? -0.28 : compact ? -0.32 : -0.22, -0.56);
          pack.rotation.z = 0.18;
          pack.scale.setScalar(portrait ? 0.32 : 0.40);
          const wood = new T.MeshStandardMaterial({ color: 0xa67c4d, roughness: 0.55 });
          const pink = new T.MeshStandardMaterial({ color: 0xc45b78, roughness: 0.7 });
          const tip = new T.MeshStandardMaterial({ color: 0xc5c8c2, roughness: 0.35, metalness: 0.2 });
          for (let i = 0; i < 3; i++) {
            const shaft = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 0.30, 8), wood);
            shaft.position.set(i * 0.02, 0, 0);
            pack.add(shaft);
            const head = new T.Mesh(new T.ConeGeometry(0.012, 0.03, 8), tip);
            head.position.set(i * 0.02, 0.16, 0);
            pack.add(head);
            const feather = new T.Mesh(new T.BoxGeometry(0.018, 0.046, 0.005), pink);
            feather.position.set(i * 0.02, -0.13, 0);
            pack.add(feather);
          }
          group.add(pack);
        }
        if (eq.quiver) {
          const pack = new T.Group();
          pack.position.set(portrait ? -0.23 : compact ? -0.22 : -0.46, portrait ? -0.29 : compact ? -0.32 : -0.22, -0.56);
          pack.rotation.z = 0.12;
          pack.scale.setScalar(portrait ? 0.24 : 0.34);
          const cloth = new T.MeshStandardMaterial({ color: 0x6d7a4e, roughness: 0.84 });
          const rim = new T.MeshStandardMaterial({ color: 0x2c3330, roughness: 0.7 });
          const quiver = new T.Mesh(new T.CylinderGeometry(0.07, 0.052, 0.34, 16), cloth);
          pack.add(quiver);
          const lip = new T.Mesh(new T.TorusGeometry(0.066, 0.012, 8, 18), rim);
          lip.position.y = 0.16;
          lip.rotation.x = Math.PI / 2;
          pack.add(lip);
          const strap = new T.Mesh(new T.BoxGeometry(0.018, 0.22, 0.012), rim);
          strap.position.set(0.07, -0.02, 0);
          pack.add(strap);
          const wood = new T.MeshStandardMaterial({ color: 0xa67c4d, roughness: 0.55 });
          const fletch = new T.MeshStandardMaterial({ color: eq.arrows ? 0xc45b78 : 0xc4b48a, roughness: 0.7 });
          for (let i = 0; i < 3; i++) {
            const shaft = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 0.28, 8), wood);
            shaft.position.set(-0.02 + i * 0.02, 0.16, 0);
            pack.add(shaft);
            const feather = new T.Mesh(new T.BoxGeometry(0.016, 0.042, 0.005), fletch);
            feather.position.set(-0.02 + i * 0.02, 0.28, 0);
            pack.add(feather);
          }
          group.add(pack);
        }
        if (eq.bow) {
          const wrap = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.09, 12), new T.MeshStandardMaterial({ color: 0x2c3330, roughness: 0.7 }));
          wrap.position.set(portrait ? 0.28 : 0.40, portrait ? -0.24 : -0.26, -0.62);
          wrap.rotation.z = 0.35;
          wrap.scale.setScalar(portrait ? 0.8 : 1);
          group.add(wrap);
        }
      },
      shoot,
      clearArrows() {
        while (stuck.length) {
          const s = stuck.pop();
          s.arrow.parent?.remove(s.arrow);
        }
      },
      resize,
      dispose() {
        disposed = true;
        cancelAnimationFrame(raf);
        renderer.dispose();
        canvas.remove();
        audio.birds?.pause();
        audio.wind?.pause();
      }
    };

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      contextLost = true;
      lostAt = performance.now();
      stats.contextLost = true;
    }, false);
    canvas.addEventListener("webglcontextrestored", () => {
      try {
        renderer.resetState?.();
        markTexturesDirty();
        resize();
        contextLost = false;
        lostAt = 0;
        stats.contextLost = false;
        last = performance.now();
      } catch (err) {
        failTo2D(err);
      }
    }, false);

    boot().catch((err) => {
      console.warn("Archery range assets failed", err);
      options.onError?.(err);
    });
    raf = requestAnimationFrame(tick);
    addEventListener("resize", resize);
    host._archeryRange = api;
    return api;
  }

  window.EzraArcheryRange = { start, webglOK };
})();
