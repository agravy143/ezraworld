/* Real-time woodland archery range for EzraWorld. Falls back silently if WebGL is missing. */
(() => {
  "use strict";
  const T = window.THREE;
  const ASSET = "assets/archery-v30/";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function webglOK() {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"));
    } catch {
      return false;
    }
  }

  function loadTex(url, srgb) {
    return new Promise((resolve, reject) => {
      new T.TextureLoader().load(url, (tex) => {
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
        tex.anisotropy = 4;
        tex.minFilter = T.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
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
      normalScale: extras.normalScale || new T.Vector2(0.55, 0.55),
      ...extras.more
    });
  }

  function canvasTex(draw, size = 512) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }
  function grassTexture() {
    return canvasTex((g, s) => {
      g.fillStyle = "#5f8a3a";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = i % 3 ? "#6f9a42" : "#4d732e";
        g.fillRect(Math.random() * s, Math.random() * s, 2, 6 + Math.random() * 8);
      }
      for (let i = 0; i < 220; i++) {
        g.fillStyle = i % 2 ? "#c4a15a" : "#8a6232";
        g.beginPath();
        g.ellipse(Math.random() * s, Math.random() * s, 3, 1.6, Math.random() * 3, 0, Math.PI * 2);
        g.fill();
      }
    });
  }
  function dirtTexture() {
    return canvasTex((g, s) => {
      g.fillStyle = "#8a6840";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = i % 2 ? "#9a7650" : "#6e5232";
        g.fillRect(Math.random() * s, Math.random() * s, 2 + Math.random() * 4, 2 + Math.random() * 3);
      }
    });
  }
  function strawTexture() {
    return canvasTex((g, s) => {
      g.fillStyle = "#d7b56a";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        g.strokeStyle = i % 2 ? "#c49a4a" : "#ead7a0";
        g.lineWidth = 1 + Math.random();
        const y = Math.random() * s;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(s, y + (Math.random() - 0.5) * 18);
        g.stroke();
      }
    }, 256);
  }
  function letterTexture(label) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#f3e6c4";
    g.beginPath();
    g.arc(128, 128, 112, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 14;
    g.strokeStyle = "#375c45";
    g.stroke();
    g.fillStyle = "#172f27";
    g.font = "bold 148px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(label), 128, 138);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function makeHand(side) {
    const g = new T.Group();
    const skin = new T.MeshStandardMaterial({ color: 0xc68662, roughness: 0.62, metalness: 0.02 });
    const palm = new T.Mesh(new T.SphereGeometry(0.045, 12, 10), skin);
    palm.scale.set(1.15, 0.72, 1.45);
    g.add(palm);
    for (let i = 0; i < 4; i++) {
      const finger = new T.Mesh(new T.CapsuleGeometry(0.011, 0.038, 4, 8), skin);
      finger.position.set((i - 1.5) * 0.018, 0.01, 0.05);
      finger.rotation.x = 0.9;
      g.add(finger);
    }
    const thumb = new T.Mesh(new T.CapsuleGeometry(0.012, 0.03, 4, 8), skin);
    thumb.position.set(side * 0.038, -0.005, 0.01);
    thumb.rotation.z = side * 0.8;
    g.add(thumb);
    const sleeve = new T.Mesh(
      new T.CylinderGeometry(0.038, 0.046, 0.16, 10),
      new T.MeshStandardMaterial({ color: 0x3d4a32, roughness: 0.88 })
    );
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(0, -0.02, -0.1);
    g.add(sleeve);
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    return g;
  }

  function makeBow(woodMat) {
    const bow = new T.Group();
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(0, 0.46, 0.02),
      new T.Vector3(0.02, 0.28, -0.05),
      new T.Vector3(0.03, 0.08, -0.07),
      new T.Vector3(0.02, 0, -0.02),
      new T.Vector3(0.03, -0.08, -0.07),
      new T.Vector3(0.02, -0.28, -0.05),
      new T.Vector3(0, -0.46, 0.02)
    ]);
    const limb = new T.Mesh(new T.TubeGeometry(curve, 28, 0.012, 7, false), woodMat);
    bow.add(limb);
    const grip = new T.Mesh(new T.CylinderGeometry(0.016, 0.018, 0.12, 10), new T.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 0.7 }));
    bow.add(grip);
    const stringMat = new T.LineBasicMaterial({ color: 0xe8dcc0 });
    const stringGeo = new T.BufferGeometry().setFromPoints([
      new T.Vector3(0, 0.46, 0.02),
      new T.Vector3(0, 0, 0.02),
      new T.Vector3(0, -0.46, 0.02)
    ]);
    const string = new T.Line(stringGeo, stringMat);
    bow.add(string);
    bow.userData.string = string;
    bow.userData.stringGeo = stringGeo;
    return bow;
  }

  function makeArrow(woodMat) {
    const arrow = new T.Group();
    const shaft = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.78, 8), woodMat);
    shaft.rotation.x = Math.PI / 2;
    arrow.add(shaft);
    const head = new T.Mesh(new T.ConeGeometry(0.028, 0.08, 8), new T.MeshStandardMaterial({ color: 0xd5ddd2, metalness: 0.7, roughness: 0.28 }));
    head.rotation.x = Math.PI / 2;
    head.position.z = 0.42;
    arrow.add(head);
    const fletchMat = new T.MeshStandardMaterial({ color: 0xe24b32, roughness: 0.55, side: T.DoubleSide });
    for (let i = 0; i < 3; i++) {
      const f = new T.Mesh(new T.PlaneGeometry(0.04, 0.12), fletchMat);
      f.position.z = -0.34;
      f.rotation.z = (i * Math.PI * 2) / 3;
      arrow.add(f);
    }
    arrow.scale.setScalar(1.35);
    arrow.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return arrow;
  }

  function makeTarget(strawMat, woodMat) {
    const root = new T.Group();
      const bale = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 0.48, 28), strawMat);
    bale.rotation.x = Math.PI / 2;
    bale.position.y = 1.18;
    bale.castShadow = true;
    bale.receiveShadow = true;
    root.add(bale);
    const face = new T.Mesh(new T.CircleGeometry(0.88, 28), strawMat.clone());
    face.position.set(0, 1.18, 0.245);
    face.receiveShadow = true;
    root.add(face);
    const plaque = new T.Mesh(new T.CircleGeometry(0.46, 24), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }));
    plaque.position.set(0, 1.18, 0.258);
    root.add(plaque);
    const legL = new T.Mesh(new T.BoxGeometry(0.1, 1.28, 0.1), woodMat);
    const legR = legL.clone();
    legL.position.set(-0.38, 0.62, -0.1);
    legR.position.set(0.38, 0.62, -0.1);
    const brace = new T.Mesh(new T.BoxGeometry(0.92, 0.08, 0.08), woodMat);
    brace.position.set(0, 0.48, -0.1);
    for (const m of [legL, legR, brace]) { m.castShadow = true; m.receiveShadow = true; root.add(m); }
    const ring = new T.Mesh(new T.TorusGeometry(0.95, 0.025, 8, 28), new T.MeshStandardMaterial({ color: 0xead49c, roughness: 0.45, emissive: 0x000000 }));
    ring.position.set(0, 1.18, 0.25);
    ring.visible = false;
    root.add(ring);
    root.userData = { bale, face, plaque, ring, hit: new T.Vector3(0, 1.18, 0.28) };
    return root;
  }

  function start(host, options = {}) {
    if (!T || !webglOK()) return null;
    const canvas = document.createElement("canvas");
    canvas.id = "range3d";
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);

    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      canvas.remove();
      return null;
    }
    if (!renderer.getContext()) {
      canvas.remove();
      return null;
    }

    const mobile = Math.min(innerWidth, innerHeight) < 820;
    const maxRatio = Math.min(devicePixelRatio || 1, mobile ? 1.05 : 1.3);
    let pixelRatio = maxRatio;
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;

    const scene = new T.Scene();
    scene.fog = new T.FogExp2(0xc9a36a, 0.018);
    const camera = new T.PerspectiveCamera(58, 1, 0.05, 180);
    camera.position.set(0, 1.52, 1.15);

    const hemi = new T.HemisphereLight(0xffe2b0, 0x3d4a28, 0.55);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xffc27a, 2.4);
    sun.position.set(-8, 10, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 48;
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.0002;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);

    const world = new T.Group();
    scene.add(world);
    const sway = [];
    const targets = [];
    const stuck = [];
    const dust = [];
    const leaves = [];
    let bowRig, bow, nocked, leftHand, rightHand;
    let drawAmt = 0, drawTarget = 0, flying = null, quality = 2, frames = 0, fps = 60, last = performance.now();
    let raf = 0, ready = false, disposed = false, dofOn = !mobile && !reduce;
    let pendingLabels = null, pendingSelect = -1;
    let pmrem, envRT, ground, path;
    const clock = { t: 0 };
    const stats = { fps: 60, quality: 2, ready: false, webgl: true };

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
      audio.birds = mk("assets/calm-nature-birds.mp3", 0.09);
      audio.wind = mk("assets/calm-nature-wind.mp3", 0.07);
    }
    function hushAmbience(on) {
      if (audio.birds) audio.birds.volume = on ? 0.03 : 0.09;
      if (audio.wind) audio.wind.volume = on ? 0.025 : 0.07;
    }

    function resize() {
      const w = host.clientWidth || 320, h = host.clientHeight || 240;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.fov = camera.aspect < 0.8 ? 68 : 56;
      camera.updateProjectionMatrix();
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
        const size = Math.max(72, Math.min(160, 980 / dist));
        btn.style.left = x - size / 2 + "px";
        btn.style.top = y - size / 2 + "px";
        btn.style.width = size + "px";
        btn.style.height = size + "px";
      });
    }

    async function boot() {
      const texNames = {
        grass: "leafy_grass",
        dirt: "forest_ground_04",
        mud: "brown_mud_leaves_01",
        leaves: "forest_leaves_04",
        straw: "thatch_roof_angled",
        wood: "weathered_brown_planks",
        oak: "oak_wood_planks"
      };
      const maps = {};
      await Promise.all(Object.entries(texNames).map(async ([k, name]) => {
        const [diff, nor, rough] = await Promise.all([
          loadTex(ASSET + "tex/" + name + "_diff.webp", true),
          loadTex(ASSET + "tex/" + name + "_nor.webp", false),
          loadTex(ASSET + "tex/" + name + "_rough.webp", false)
        ]);
        const repeat = k === "grass" || k === "dirt" || k === "mud" || k === "leaves" ? 10 : 2;
        for (const t of [diff, nor, rough]) t.repeat.set(repeat, repeat);
        maps[k] = { diff, nor, rough };
      }));

      const grassMap = grassTexture();
      grassMap.repeat.set(16, 16);
      const dirtMap = dirtTexture();
      dirtMap.repeat.set(6, 10);
      const strawMap = strawTexture();
      strawMap.repeat.set(3, 3);
      const grassMat = pbr(maps.grass, { roughness: 0.95, color: 0xffffff });
      grassMat.map = grassMap;
      grassMat.normalMap = null;
      const dirtMat = pbr(maps.dirt, { roughness: 0.92, color: 0xffffff });
      dirtMat.map = dirtMap;
      dirtMat.normalMap = null;
      const strawFace = strawMap;
      const mudMat = pbr(maps.mud, { roughness: 0.9 });
      const leafMat = pbr(maps.leaves, { roughness: 0.88 });
      const strawMat = pbr(maps.straw, { roughness: 0.86, color: 0xffe2a8 });
      strawMat.map = strawFace;
      const woodMat = pbr(maps.wood, { roughness: 0.7 });
      const oakMat = pbr(maps.oak, { roughness: 0.62 });
      strawMat.map.repeat.set(2, 2);
      woodMat.map.repeat.set(1, 2);

      ground = new T.Mesh(new T.PlaneGeometry(90, 90, 1, 1), grassMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      world.add(ground);
      path = new T.Mesh(new T.PlaneGeometry(3.2, 28), dirtMat);
      path.rotation.x = -Math.PI / 2;
      path.position.set(0, 0.015, -12);
      path.receiveShadow = true;
      world.add(path);
      const leafBed = new T.Mesh(new T.PlaneGeometry(8, 22), grassMat);
      leafBed.rotation.x = -Math.PI / 2;
      leafBed.position.set(-6.2, 0.012, -12);
      leafBed.receiveShadow = true;
      world.add(leafBed);
      const mudPatch = new T.Mesh(new T.CircleGeometry(3.2, 20), mudMat);
      mudPatch.rotation.x = -Math.PI / 2;
      mudPatch.position.set(4.6, 0.014, -7);
      mudPatch.receiveShadow = true;
      world.add(mudPatch);

      const depths = [-9.4, -12.2, -15.1];
      const xs = [-2.55, 0.05, 2.65];
      for (let i = 0; i < 3; i++) {
        const tg = makeTarget(strawMat, woodMat);
        tg.position.set(xs[i], 0, depths[i]);
        tg.rotation.y = (i - 1) * 0.04;
        world.add(tg);
        targets.push(tg);
      }

      const loader = new window.EzraGLTFLoader();
      const loadModel = (file) => loader.loadAsync(ASSET + "models/" + file).then((g) => g.scene);
      const [pine, fir, tree, shrub, shrubS, fern, rock, stump] = await Promise.all([
        loadModel("pine_sapling.glb"),
        loadModel("fir_sapling.glb"),
        loadModel("island_tree.glb"),
        loadModel("shrub.glb"),
        loadModel("shrub_small.glb"),
        loadModel("fern.glb"),
        loadModel("rock.glb"),
        loadModel("stump.glb")
      ]);
      const prep = (src, scale) => {
        const o = src.clone(true);
        o.scale.setScalar(scale);
        o.traverse((n) => {
          if (n.isMesh) {
            n.castShadow = false;
            n.receiveShadow = true;
            if (n.material) {
              const mats = Array.isArray(n.material) ? n.material : [n.material];
              mats.forEach((m) => {
                if (m.map) m.map.colorSpace = T.SRGBColorSpace;
                if (m.transparent || (m.alphaTest && m.alphaTest > 0) || /twig|leaf|needle|branch/i.test(m.name || "")) {
                  m.transparent = true;
                  m.alphaTest = Math.max(m.alphaTest || 0, 0.35);
                  m.side = T.DoubleSide;
                  m.depthWrite = true;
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
        sway.push({ obj: o, phase: Math.random() * 6.28, amp: 0.012 + Math.random() * 0.02 });
        return o;
      };
      plant(tree, 2.4, -9.5, -18, 0.4);
      plant(tree, 2.1, 10.2, -20, -0.6);
      plant(tree, 2.6, 8.4, -30, 0.2);
      plant(pine, 4.6, -6.2, -14, 0.3);
      plant(fir, 4.8, 6.6, -15, -0.4);
      plant(pine, 5.0, -8.8, -24, 1.4);
      plant(fir, 4.6, 9.1, -25, 0.8);
      plant(shrub, 1.3, -5.8, -10.5, 0.5);
      plant(shrub, 1.1, 5.9, -11.2, -0.7);
      plant(shrubS, 3.4, -4.8, -8.2, 1.1);
      plant(shrubS, 3.1, 5.2, -8.6, 0.2);
      plant(fern, 1.4, -5.6, -6.4, 0.9);
      plant(fern, 1.2, 5.8, -6.8, -0.3);
      plant(stump, 1.1, -5.6, -12.5, 0.4);
      const rockA = prep(rock, 4.2);
      rockA.position.set(3.4, 0, -6.2);
      rockA.rotation.y = 0.7;
      world.add(rockA);
      const rockB = prep(rock, 3.1);
      rockB.position.set(-3.8, 0, -9.4);
      world.add(rockB);

      try {
        const hdr = await window.EzraRGBELoader.load(ASSET + "hdri/autumn_forest_04_1k.hdr");
        pmrem = new T.PMREMGenerator(renderer);
        envRT = pmrem.fromEquirectangular(hdr);
        scene.background = hdr;
        scene.environment = envRT.texture;
        scene.backgroundRotation = new T.Euler(0, 1.15, 0);
        scene.environmentRotation = new T.Euler(0, 1.15, 0);
        hdr.mapping = T.EquirectangularReflectionMapping;
      } catch (err) {
        scene.background = new T.Color(0x87a0b8);
      }

      bowRig = new T.Group();
      camera.add(bowRig);
      scene.add(camera);
      bow = makeBow(oakMat);
      bow.position.set(0.22, -0.22, -0.48);
      bow.rotation.set(0.05, 0.38, 0.04);
      bow.scale.setScalar(1.15);
      bowRig.add(bow);
      nocked = makeArrow(oakMat);
      nocked.position.set(0.18, -0.16, -0.28);
      nocked.scale.setScalar(1.1);
      nocked.rotation.set(0.02, 0.02, 0);
      bowRig.add(nocked);
      leftHand = makeHand(1);
      leftHand.position.set(0.22, -0.22, -0.46);
      leftHand.rotation.set(0.2, 0.4, 0.1);
      bowRig.add(leftHand);
      rightHand = makeHand(-1);
      rightHand.position.set(0.26, -0.24, -0.14);
      rightHand.rotation.set(0.1, -0.2, -0.2);
      bowRig.add(rightHand);

      const leafGeo = new T.PlaneGeometry(0.12, 0.08);
      const leafColors = [0xc46a2a, 0xd4a017, 0x8a4b1f, 0xb85c38];
      for (let i = 0; i < (reduce ? 8 : 28); i++) {
        const m = new T.Mesh(leafGeo, new T.MeshStandardMaterial({ color: leafColors[i % 4], side: T.DoubleSide, roughness: 0.8 }));
        m.position.set((Math.random() - 0.5) * 16, 1 + Math.random() * 5, -4 - Math.random() * 22);
        m.userData.spin = Math.random() * 2;
        world.add(m);
        leaves.push(m);
      }
      const dustGeo = new T.BufferGeometry();
      const dustCount = reduce ? 40 : 120;
      const pos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 14;
        pos[i * 3 + 1] = Math.random() * 3.2;
        pos[i * 3 + 2] = -2 - Math.random() * 20;
      }
      dustGeo.setAttribute("position", new T.BufferAttribute(pos, 3));
      const motes = new T.Points(dustGeo, new T.PointsMaterial({ color: 0xffe6b0, size: 0.035, transparent: true, opacity: 0.45, depthWrite: false }));
      world.add(motes);
      world.userData.motes = motes;

      ready = true;
      stats.ready = true;
      if (pendingLabels) api.setLabels(pendingLabels);
      api.select(pendingSelect);
      options.onReady?.();
    }

    function setString(amount) {
      if (!bow) return;
      const pull = 0.02 + amount * 0.34;
      const pts = [new T.Vector3(0, 0.46, 0.02), new T.Vector3(0, 0, pull), new T.Vector3(0, -0.46, 0.02)];
      bow.userData.stringGeo.setFromPoints(pts);
      bow.userData.stringGeo.attributes.position.needsUpdate = true;
      if (nocked) {
        nocked.visible = !flying;
        nocked.position.z = -0.2 + amount * 0.32;
      }
      if (rightHand) rightHand.position.z = -0.14 + amount * 0.32;
    }

    function burst(at) {
      const geo = new T.BufferGeometry();
      const n = 18;
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        arr[i * 3] = at.x + (Math.random() - 0.5) * 0.08;
        arr[i * 3 + 1] = at.y + (Math.random() - 0.5) * 0.08;
        arr[i * 3 + 2] = at.z + (Math.random() - 0.5) * 0.08;
      }
      geo.setAttribute("position", new T.BufferAttribute(arr, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xcbb892, size: 0.05, transparent: true, opacity: 0.9, depthWrite: false }));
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
        g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
        o.connect(g).connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.18);
      } catch (_) {}
    }

    function shoot(index) {
      if (!ready || flying || index < 0 || !targets[index]) return Promise.resolve(false);
      const arrow = makeArrow(new T.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.55 }));
      const start = new T.Vector3();
      nocked.getWorldPosition(start);
      arrow.position.copy(start);
      scene.add(arrow);
      nocked.visible = false;
      const dest = targets[index].userData.hit.clone();
      targets[index].localToWorld(dest);
      const dist = start.distanceTo(dest);
      const duration = reduce ? 0.05 : Math.min(1.35, 0.7 + dist * 0.03);
      arrow.scale.setScalar(2.1);
      flying = { arrow, start, dest, t: 0, duration, index, wobble: 0 };
      drawTarget = 0;
      return new Promise((resolve) => { flying.resolve = resolve; });
    }

    function tick(now) {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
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
          dofOn = false;
        } else if (fps > 52 && quality < 2) {
          quality++;
          pixelRatio = Math.min(maxRatio, pixelRatio + 0.1);
          renderer.setPixelRatio(pixelRatio);
        }
        stats.quality = quality;
      } else {
        clock.sample = (clock.sample || 0) + dt;
      }

      drawAmt += (drawTarget - drawAmt) * Math.min(1, dt * 8);
      setString(drawAmt);

      {
        const breath = reduce ? 0 : Math.sin(clock.t * 1.15) * 0.012;
        const swayCam = reduce ? 0 : Math.sin(clock.t * 0.7) * 0.006;
        camera.position.y = 1.52 + breath;
        camera.lookAt(swayCam * 2, 1.22 + breath, -12);
      }
      if (!reduce) {
        const breath = Math.sin(clock.t * 1.15) * 0.012;
        const swayCam = Math.sin(clock.t * 0.7) * 0.006;
        if (bowRig) {
          const tension = drawAmt * 0.012;
          bowRig.position.x = Math.sin(clock.t * 2.1) * (0.004 + tension);
          bowRig.position.y = Math.cos(clock.t * 1.7) * (0.003 + tension);
          bowRig.rotation.z = Math.sin(clock.t * 1.3) * 0.01;
        }
        for (const s of sway) {
          s.obj.rotation.z = Math.sin(clock.t * 0.8 + s.phase) * s.amp;
          s.obj.rotation.x = Math.cos(clock.t * 0.6 + s.phase) * s.amp * 0.4;
        }
        for (const leaf of leaves) {
          leaf.position.y -= dt * (0.25 + leaf.userData.spin * 0.1);
          leaf.position.x += Math.sin(clock.t + leaf.userData.spin) * dt * 0.25;
          leaf.rotation.x += dt * 0.8;
          leaf.rotation.z += dt * 0.5;
          if (leaf.position.y < 0.05) {
            leaf.position.y = 3.5 + Math.random() * 2;
            leaf.position.z = -4 - Math.random() * 22;
          }
        }
        const motes = world.userData.motes;
        if (motes) motes.rotation.y += dt * 0.02;
      }

      if (flying) {
        flying.t += dt;
        const p = Math.min(1, flying.t / flying.duration);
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
          flying.arrow.position.set(0.12, 1.28, 0.62);
          flying.arrow.rotation.set(-0.15, Math.PI, 0.2);
          flying.arrow.scale.setScalar(1.7);
          stuck.push({ arrow: flying.arrow, t: 0 });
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
        const w = Math.sin(s.t * 18) * Math.exp(-s.t * 4) * 0.12;
        s.arrow.rotation.x = w;
        s.arrow.rotation.z = w * 0.4;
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

      renderer.render(scene, camera);
      placeOverlay();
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
