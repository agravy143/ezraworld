/* Ezra Stage 1: first-person stylized island with original procedural models. */
(function () {
  "use strict";
  if (!window.THREE) return;

  var KEY = "ezraExplore.v1";
  var canvas = document.getElementById("world");
  var confC = document.getElementById("confetti");
  var cctx = confC.getContext("2d");

  var THEMES = {
    classic: { id: "classic", name: "Classic", skyTop: "#3d97d8", skyBot: "#d7f1ff", fog: 0xb7e4f5, grass: "#6fbf5a", grass2: "#4ea24a", path: "#d2b07a", sand: "#efd39a", waterS: "#4ec4d4", waterD: "#1d6fa8", greet: "Hi Ezra! Let's explore the sunny island!", egg: "#f0c14a", leaf: "#2f8a3a" },
    christmas: { id: "christmas", name: "Christmas", skyTop: "#4f97cc", skyBot: "#e7f4ff", fog: 0xc5dff0, grass: "#d5e8f4", grass2: "#b7d3e6", path: "#d9a85a", sand: "#e7f1f8", waterS: "#6eb4d4", waterD: "#2d6f9a", greet: "Merry Christmas, Ezra! The island is covered in snow and twinkly lights!", egg: "#e85d6a", leaf: "#1f6b3a" },
    valentine: { id: "valentine", name: "Valentine", skyTop: "#f0a0c4", skyBot: "#ffe6f2", fog: 0xffd6e8, grass: "#86d07e", grass2: "#6fbf6a", path: "#f0c0d0", sand: "#f6d7c4", waterS: "#6ec4ea", waterD: "#3a8fbe", greet: "Happy Valentine's Day, Ezra!", egg: "#ff7fbf", leaf: "#3a9a4a" },
    easter: { id: "easter", name: "Easter", skyTop: "#7ec4ee", skyBot: "#f3ffe0", fog: 0xe7f6d8, grass: "#86d878", grass2: "#6fc86a", path: "#ead39a", sand: "#f6e2b0", waterS: "#5ec4e8", waterD: "#2f8fbe", greet: "Happy Easter, Ezra!", egg: "#c9a0ff", leaf: "#3aa34a" },
    july4: { id: "july4", name: "July 4", skyTop: "#3d97d8", skyBot: "#ffe9a0", fog: 0xd7ecff, grass: "#62c85c", grass2: "#4fb04c", path: "#e0c078", sand: "#f0d080", waterS: "#3db7e0", waterD: "#1a6fa0", greet: "Happy 4th of July, Ezra!", egg: "#4d7dff", leaf: "#2d8a38" },
    halloween: { id: "halloween", name: "Halloween", skyTop: "#e09a58", skyBot: "#ffe0b0", fog: 0xf0d0a0, grass: "#c9a24a", grass2: "#b0893a", path: "#d8b070", sand: "#e8c888", waterS: "#4aa0c8", waterD: "#2a6f98", greet: "Happy Halloween, Ezra!", egg: "#ff8a1f", leaf: "#c46a22" },
    thanksgiving: { id: "thanksgiving", name: "Thanksgiving", skyTop: "#e0b060", skyBot: "#ffe6b8", fog: 0xf0dcb0, grass: "#c9a04a", grass2: "#b88838", path: "#d8b070", sand: "#e8c888", waterS: "#4aa8c8", waterD: "#2a7198", greet: "Happy Thanksgiving, Ezra!", egg: "#d4782a", leaf: "#c46a22" }
  };
  var THEME_ORDER = ["auto", "classic", "christmas", "valentine", "easter", "july4", "halloween", "thanksgiving"];
  var TITLES = [
    { lv: 1, name: "Hatchling Scout", xp: 0 }, { lv: 2, name: "Trail Tracker", xp: 40 },
    { lv: 3, name: "Island Ranger", xp: 90 }, { lv: 4, name: "Zip Line Rider", xp: 160 },
    { lv: 5, name: "Dino Champion", xp: 250 }, { lv: 6, name: "Super Explorer", xp: 360 },
    { lv: 7, name: "Island Hero", xp: 500 }
  ];
  var AREAS = [
    { id: "home", name: "Home Meadow", x: 0, z: 12, r: 12 },
    { id: "pond", name: "Fishing Pond", x: -22, z: 4, r: 11 },
    { id: "forest", name: "Nature Trail", x: 26, z: 6, r: 12 },
    { id: "zipn", name: "Zip Hills", x: 0, z: -26, r: 12 },
    { id: "beach", name: "Sunny Beach", x: 0, z: 38, r: 10 },
    { id: "cove", name: "Calming Cove", x: 12, z: 34, r: 8 },
    { id: "falls", name: "Waterfall", x: -36, z: -2, r: 8 }
  ];
  var ZIPS = [
    { id: "zipA", name: "North Zip Line", ax: -16, az: -26, bx: 16, bz: -26, ah: 6.4, bh: 6.4 },
    { id: "zipB", name: "Lookout Zip Line", ax: 18, az: -18, bx: 30, bz: -16, ah: 5.6, bh: 6.8 },
    { id: "zipC", name: "Beach Zip Line", ax: -14, az: 32, bx: 14, bz: 32, ah: 5.2, bh: 5.2 }
  ];
  var TREE_SPOTS = [[-10, 14], [10, 16], [-6, -10], [8, -8], [14, 18], [-14, 20], [20, 0], [-4, 22], [6, 28], [-20, 18], [24, 16], [4, -14], [-22, -12], [32, 4], [-8, 30], [18, 24], [28, -4], [-24, -10], [12, 8], [-12, 8]];
  var EGG_SPOTS = [[1.6, 10.5], [8, 4], [0, -4], [-12, 12], [12, 14], [-20, -6], [-34, 14], [22, -2], [32, 10], [0, -22], [-8, 36], [28, -10]];
  var EGG_SPOTS_B = [[4, 10], [-4, -8], [-14, 0], [16, 8], [-18, 12], [-34, 8], [24, 12], [34, 2], [-2, -18], [10, -20], [6, 34], [20, -8]];
  var FACTS = [
    "Dinosaurs laid eggs in nests, just like birds do today!",
    "The letter E is for Egg and Explorer!",
    "A baby dinosaur is called a hatchling.",
    "Fish breathe with gills under the water.",
    "Deer leave heart-shaped tracks in the mud.",
    "Trees give animals shade and homes.",
    "Water helps flowers stand up and bloom.",
    "A waterfall is water falling from a high place.",
    "Ducks have webbed feet that help them swim.",
    "T-Rex walked on two strong legs.",
    "Triceratops had three horns.",
    "Zip lines help explorers glide from hill to hill!"
  ];
  var HOLIDAY_FACTS = {
    christmas: ["Christmas trees stay green even in winter!", "Snow is made of tiny ice crystals.", "A gift can be a kind hug!"],
    valentine: ["Hearts can mean I love you!", "Pink and red are Valentine colors.", "Kind words are a Valentine gift."],
    easter: ["Baby chicks hatch from eggs in spring!", "Bunnies hop with strong back legs.", "Spring flowers grow when the weather warms."],
    july4: ["Stars shine in the night sky.", "Red, white, and blue are summer parade colors.", "Fireworks sparkle, then fade so we can rest."],
    halloween: ["Pumpkins grow on vines.", "Owls can turn their heads almost all the way around.", "Friendly costumes are for pretend play."],
    thanksgiving: ["Leaves change color in the fall.", "We can say thank you for food and friends.", "Turkeys say gobble gobble!"]
  };
  var FISH_ROUNDS = [
    { ask: "Catch the fish with the letter M!", ans: "M", opts: ["M", "S", "B", "T"] },
    { ask: "Catch the fish with the letter E! E is for Ezra!", ans: "E", opts: ["A", "E", "P", "R"] },
    { ask: "Catch the fish with 5 dots!", ans: "5", opts: ["3", "5", "2", "8"] },
    { ask: "Catch the fish with the number 2!", ans: "2", opts: ["2", "7", "4", "9"] },
    { ask: "Catch the blue fish!", ans: "blue", opts: ["blue", "red", "green", "yellow"] },
    { ask: "Catch the yellow fish!", ans: "yellow", opts: ["pink", "yellow", "blue", "orange"] },
    { ask: "Catch the fish that says CAT!", ans: "CAT", opts: ["CAT", "DOG", "SUN", "BUG"] },
    { ask: "Catch the fish that says GO!", ans: "GO", opts: ["NO", "GO", "UP", "ME"] },
    { ask: "Catch the fish with 2 + 1!", ans: "3", opts: ["3", "5", "1", "4"] },
    { ask: "Catch the fish with 1 + 1!", ans: "2", opts: ["4", "2", "3", "0"] },
    { ask: "Catch the fish that starts with the /s/ sound!", ans: "SUN", opts: ["SUN", "MOON", "PIG", "TOP"] },
    { ask: "Catch the fish with 4 stars!", ans: "4", opts: ["1", "4", "2", "6"] }
  ];
  var HUNT_ROUNDS = [
    { ask: "These tracks look like little hearts. Who walked here?", hint: "Look for the animal with heart-shaped tracks.", ans: "deer", fact: "Deer are gentle plant eaters.", opts: [["deer", "Deer"], ["duck", "Duck"], ["bear", "Bear"], ["trex", "T-Rex"]] },
    { ask: "These tracks are webbed, like swim feet. Who walked here?", hint: "Webbed feet help an animal swim.", ans: "duck", fact: "Ducks have webbed feet.", opts: [["turkey", "Turkey"], ["duck", "Duck"], ["deer", "Deer"], ["tri", "Triceratops"]] },
    { ask: "These big round tracks belong to a forest friend. Who is it?", hint: "This animal is big and loves berries.", ans: "bear", fact: "Bears eat berries, fish, and plants.", opts: [["bear", "Bear"], ["duck", "Duck"], ["deer", "Deer"], ["turkey", "Turkey"]] },
    { ask: "These tracks have three toes and look huge! Which dinosaur?", hint: "This dinosaur has tiny arms.", ans: "trex", fact: "T-Rex walked on two strong legs.", opts: [["tri", "Triceratops"], ["trex", "T-Rex"], ["deer", "Deer"], ["bear", "Bear"]] },
    { ask: "This animal has three horns. Who is it?", hint: "Tri means three.", ans: "tri", fact: "Triceratops had three horns and a big frill.", opts: [["trex", "T-Rex"], ["tri", "Triceratops"], ["duck", "Duck"], ["turkey", "Turkey"]] },
    { ask: "Gobble gobble! Who lives near the meadow and the trees?", hint: "This bird says gobble.", ans: "turkey", fact: "Turkeys live in woods and fields.", opts: [["turkey", "Turkey"], ["duck", "Duck"], ["bear", "Bear"], ["tri", "Triceratops"]] },
    { ask: "This animal hops and has long ears. Who is it?", hint: "Rabbits hop.", ans: "rabbit", fact: "Rabbits hop with strong back legs.", opts: [["rabbit", "Rabbit"], ["duck", "Duck"], ["deer", "Deer"], ["turkey", "Turkey"]] },
    { ask: "Which letter does DEER start with?", hint: "Deer starts with the /d/ sound.", ans: "D", fact: "D is for Deer!", opts: [["B", "B"], ["D", "D"], ["T", "T"], ["F", "F"]] }
  ];

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist2(ax, az, bx, bz) { return Math.hypot(ax - bx, az - bz); }
  function todayDate() {
    var q = /[?&]date=(\d{4}-\d{2}-\d{2})/.exec(location.search);
    if (q) { var p = q[1].split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
    return new Date();
  }
  function autoThemeId(d) {
    d = d || todayDate();
    var m = d.getMonth() + 1, day = d.getDate();
    if (m === 12) return "christmas";
    if (m === 2 && day >= 7 && day <= 21) return "valentine";
    if ((m === 3 && day >= 20) || (m === 4 && day <= 20)) return "easter";
    if (m === 7 && day <= 10) return "july4";
    if (m === 10) return "halloween";
    if (m === 11) return "thanksgiving";
    return "classic";
  }
  function article(name) { return /^[aeiou]/i.test(name) ? "an" : "a"; }
  function freshComfort() { return { sfx: 70, music: 35, fx: "calm", speed: 70, look: 60, bob: false, guide: true, speak: true, third: false }; }
  function fresh() { return { v: 1, xp: 0, eggs: [], eggRound: 0, areas: {}, zips: {}, fish: 0, hunt: 0, badges: [], hat: 0, themePref: "auto", stars: 0, bloomed: false, comfort: freshComfort() }; }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && o.v === 1) { o.comfort = Object.assign(freshComfort(), o.comfort || {}); return Object.assign(fresh(), o); }
    } catch (e) {}
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var S = load();
  var themePref = /[?&]theme=([a-z0-9]+)/.exec(location.search);
  if (themePref && THEMES[themePref[1]]) S.themePref = themePref[1];
  var theme = THEMES[S.themePref === "auto" ? autoThemeId() : (THEMES[S.themePref] ? S.themePref : autoThemeId())];

  var player = { x: 0.4, z: 16.2, y: 2, vy: 0, yaw: 0, speed: 0 };
  var camYaw = 0, camPitch = 0.1, EYE = 1.58;
  var keys = {}, stick = { on: false, dx: 0, dy: 0, id: null }, look = { on: false, id: null, x: 0, y: 0 };
  var started = false, riding = null, near = null, tool = "basket";
  var fishRound = 0, huntRound = 0, confetti = [], spoken = [], lastSay = "";
  var audioCtx = null, webglOk = false, frames = 0, jumpQueued = false, stepClock = 0;
  var renderer, scene, camera, clock = new THREE.Clock();
  var world = new THREE.Group(), themeBits = new THREE.Group(), colliders = [];
  var waterUni, fallUni, clouds = [], animals = [], fishies = [], eggMeshes = [], plants = [], tracks = [];
  var toolRoot, sprayPool = [], bobber = null, heldEgg = null, ripple = null;
  var tex = {}, thirdPerson = false, avatar = null, pendingLevel = null, snow = null;
  var ambGain = null, musicGain = null;

  function canvasTex(size, draw, repeat) {
    var c = document.createElement("canvas"); c.width = c.height = size;
    draw(c.getContext("2d"), size);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat || 1, repeat || 1);
    t.anisotropy = 4;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  function noise(ctx, size, alpha, color) {
    for (var i = 0; i < size * 8; i++) {
      ctx.fillStyle = color || "rgba(255,255,255," + (Math.random() * alpha) + ")";
      ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
  }
  function bumpTex(draw) {
    var c = document.createElement("canvas"); c.width = c.height = 128;
    var g = c.getContext("2d"); g.fillStyle = "#808080"; g.fillRect(0, 0, 128, 128); draw(g, 128);
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
  }
  function makeTextures() {
    tex.grass = canvasTex(256, function (g, s) {
      g.fillStyle = theme.id === "christmas" ? "#dcecf6" : theme.grass; g.fillRect(0, 0, s, s);
      for (var i = 0; i < 1200; i++) { g.strokeStyle = i % 2 ? theme.grass2 : "rgba(255,255,255,0.16)"; g.beginPath(); var x = Math.random() * s, y = Math.random() * s; g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 3, y - 6); g.stroke(); }
      noise(g, s, 0.08);
    }, 18);
    tex.snow = canvasTex(256, function (g, s) { g.fillStyle = "#e8f4fb"; g.fillRect(0, 0, s, s); noise(g, s, 0.18, "rgba(150,186,214,0.28)"); noise(g, s, 0.2, "rgba(255,255,255,0.5)"); }, 12);
    tex.sand = canvasTex(256, function (g, s) { g.fillStyle = theme.sand; g.fillRect(0, 0, s, s); noise(g, s, 0.16, "rgba(150,110,50,0.2)"); }, 8);
    tex.bark = canvasTex(128, function (g, s) {
      g.fillStyle = "#7a4e2c"; g.fillRect(0, 0, s, s);
      for (var x = 0; x < s; x += 6) { g.fillStyle = x % 12 ? "#5c381c" : "#9a6840"; g.fillRect(x, 0, 3, s); }
      noise(g, s, 0.1);
    }, 1);
    tex.leaf = canvasTex(128, function (g, s) {
      g.clearRect(0, 0, s, s);
      for (var i = 0; i < 18; i++) { g.fillStyle = i % 2 ? theme.leaf : "#3f9a48"; g.beginPath(); g.ellipse(18 + (i * 17) % 96, 16 + (i * 29) % 96, 12, 6, i, 0, 6.3); g.fill(); }
    }, 1);
    tex.wood = canvasTex(256, function (g, s) {
      g.fillStyle = "#c48a4a"; g.fillRect(0, 0, s, s);
      for (var y = 0; y < s; y += 5) { g.fillStyle = "rgba(90,48,16,0.08)"; g.fillRect(0, y, s, 2); }
      noise(g, s, 0.08);
    }, 2);
    tex.roof = canvasTex(256, function (g, s) {
      g.fillStyle = "#b55232"; g.fillRect(0, 0, s, s);
      for (var y = 0; y < s; y += 18) for (var x = ((y / 18) % 2) * 12; x < s; x += 24) {
        g.fillStyle = "#8e3c24"; g.fillRect(x + 1, y + 1, 22, 16);
        g.fillStyle = "#d46a42"; g.fillRect(x + 1, y + 1, 22, 4);
      }
    }, 2);
    tex.stone = canvasTex(128, function (g, s) { g.fillStyle = "#8e969e"; g.fillRect(0, 0, s, s); noise(g, s, 0.22, "rgba(40,40,50,0.22)"); noise(g, s, 0.16, "rgba(255,255,255,0.2)"); }, 2);
    tex.egg = canvasTex(128, function (g, s) {
      g.fillStyle = theme.egg; g.fillRect(0, 0, s, s);
      g.fillStyle = "rgba(255,255,255,0.55)";
      for (var i = 0; i < 14; i++) { g.beginPath(); g.arc((i * 37) % s, (i * 53) % s, 6, 0, 6.3); g.fill(); }
    }, 1);
    tex.bump = bumpTex(function (g, s) { noise(g, s, 0.5, "rgba(255,255,255,0.35)"); noise(g, s, 0.35, "rgba(0,0,0,0.25)"); });
    tex.barkBump = bumpTex(function (g, s) { for (var x = 0; x < s; x += 5) { g.fillStyle = x % 10 ? "#5a5a5a" : "#b4b4b4"; g.fillRect(x, 0, 2, s); } });
    tex.roofBump = bumpTex(function (g, s) { for (var y = 0; y < s; y += 10) { g.fillStyle = "#4a4a4a"; g.fillRect(0, y, s, 2); g.fillStyle = "#cfcfcf"; g.fillRect(0, y + 2, s, 3); } });
  }
  function std(map, opts) {
    opts = opts || {};
    return new THREE.MeshStandardMaterial({
      map: map || null, bumpMap: opts.bump || tex.bump, bumpScale: opts.bumpScale == null ? 0.05 : opts.bumpScale,
      color: opts.color == null ? 0xffffff : opts.color, roughness: opts.rough == null ? 0.8 : opts.rough, metalness: opts.metal || 0.02,
      emissive: opts.emissive || 0x000000, emissiveIntensity: opts.ei || 1, transparent: !!opts.transparent, opacity: opts.opacity == null ? 1 : opts.opacity,
      side: opts.side || THREE.FrontSide, alphaTest: opts.alphaTest || 0
    });
  }
  function mesh(geo, mat, x, y, z, parent, shadow) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    (parent || world).add(m);
    return m;
  }
  function lathe(profile, segs) {
    return new THREE.LatheGeometry(profile.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), segs || 14);
  }
  function rockGeo(s) {
    var geo = new THREE.IcosahedronGeometry(s, 1);
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var n = 0.8 + 0.25 * Math.sin(x * 3.2 + z * 2.1) * Math.cos(y * 2.6);
      pos.setXYZ(i, x * n, y * n * 0.7, z * n);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function islandMask(x, z) { return clamp((78 - Math.hypot(x / 1.05, z / 0.95)) / 14, 0, 1); }
  function hill(x, z, cx, cz, h, r) { var d = dist2(x, z, cx, cz); if (d > r) return 0; var t = 1 - d / r; return h * t * t; }
  function baseHeight(x, z) {
    var m = islandMask(x, z); if (m <= 0) return -2.1;
    var h = 1.4 + Math.sin(x * 0.12) * 0.42 + Math.cos(z * 0.1) * 0.34;
    h += hill(x, z, -16, -26, 4.6, 11) + hill(x, z, 16, -26, 4.6, 11) + hill(x, z, 30, -16, 5.2, 10);
    h += hill(x, z, -14, 32, 3.3, 10) + hill(x, z, 14, 32, 3.3, 10) + hill(x, z, -36, -6, 5.6, 8);
    var pondD = dist2(x, z, -28, 4); if (pondD < 12.5) h = Math.min(h, -0.2 + pondD * 0.05);
    if (z > 36) h = Math.min(h, 0.45 + (50 - z) * 0.03);
    if (dist2(x, z, -36, -1) < 3.6) h = Math.min(h, 0.4);
    return h * m + (1 - m) * -1.3;
  }
  function rampY(x, z, ax, az, bx, bz, ay, by, w) {
    var dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz || 1;
    var t = ((x - ax) * dx + (z - az) * dz) / len2;
    if (t < -0.04 || t > 1.04) return null;
    t = clamp(t, 0, 1);
    if (dist2(x, z, ax + dx * t, az + dz * t) > w) return null;
    return ay + (by - ay) * t;
  }
  function heightAt(x, z) {
    var h = baseHeight(x, z);
    ZIPS.forEach(function (zp) {
      var ra = rampY(x, z, zp.ax, zp.az + 9, zp.ax, zp.az, baseHeight(zp.ax, zp.az + 9), zp.ah, 2.2);
      var rb = rampY(x, z, zp.bx, zp.bz + 9, zp.bx, zp.bz, baseHeight(zp.bx, zp.bz + 9), zp.bh, 2.2);
      if (ra != null) h = Math.max(h, ra); if (rb != null) h = Math.max(h, rb);
    });
    if (x > -27 && x < -15 && z > 2.5 && z < 5.5) h = Math.max(h, 1.16);
    return h;
  }
  function onDock(x, z) { return x > -27 && x < -15 && z > 2.5 && z < 5.5; }
  function inPond(x, z) { return dist2(x, z, -28, 4) < 10.4 && !onDock(x, z); }
  function blocked(x, z) {
    for (var i = 0; i < colliders.length; i++) if (dist2(x, z, colliders[i].x, colliders[i].z) < colliders[i].r) return true;
    for (var a = 0; a < animals.length; a++) if (dist2(x, z, animals[a].position.x, animals[a].position.z) < 0.8) return true;
    return false;
  }
  function walkable(x, z) { return islandMask(x, z) > 0.14 && !inPond(x, z) && !blocked(x, z) && heightAt(x, z) > -0.15; }
  function addCollider(x, z, r) { colliders.push({ x: x, z: z, r: r }); }

  function makeSky() {
    var c = document.createElement("canvas"); c.width = 8; c.height = 256;
    var g = c.getContext("2d"), grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, theme.skyTop); grd.addColorStop(1, theme.skyBot);
    g.fillStyle = grd; g.fillRect(0, 0, 8, 256);
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(220, 20, 14), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false, depthWrite: false })));
    var sunDisc = new THREE.Mesh(new THREE.SphereGeometry(5.5, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false }));
    sunDisc.position.set(68, 74, 28); scene.add(sunDisc);
    clouds = [];
    var puff = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    for (var i = 0; i < 8; i++) {
      var cloud = new THREE.Group();
      [[0, 0, 0, 2.8], [2.2, 0.2, 0.3, 2.1], [-2, 0.15, -0.2, 2]].forEach(function (p) {
        mesh(lathe([[0.02, -p[3] * 0.4], [p[3] * 0.75, -0.1], [p[3], 0.15], [0.02, p[3] * 0.35]], 10), puff, p[0], p[1], p[2], cloud, false);
      });
      cloud.position.set(-46 + i * 14, 23 + (i % 3), -32 + (i % 4) * 12);
      scene.add(cloud); clouds.push(cloud);
    }
  }

  function makeTerrain() {
    var geo = new THREE.PlaneGeometry(176, 176, 104, 104);
    geo.rotateX(-Math.PI / 2);
    var pos = geo.attributes.position, colors = [];
    for (var i = 0; i < pos.count; i++) { pos.setY(i, heightAt(pos.getX(i), pos.getZ(i))); colors.push(1, 1, 1); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    var mat = std(theme.id === "christmas" ? tex.snow : tex.grass, { bumpScale: 0.14, rough: 0.92 });
    mat.vertexColors = true;
    var terrain = new THREE.Mesh(geo, mat);
    terrain.receiveShadow = true; world.add(terrain);
    paintTerrain(terrain); world.userData.terrain = terrain;
  }
  function paintTerrain(terrain) {
    var pos = terrain.geometry.attributes.position, col = terrain.geometry.attributes.color;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i), r = 1, g = 1, b = 1;
      var path = (Math.abs(x) < 3.2 && z > -28 && z < 40) || (Math.abs(z - 4) < 2.5 && x > -28 && x < 28) || (x > 16 && x < 34 && Math.abs(z - 6) < 2.5);
      if (path) { r = 1.08; g = 0.9; b = 0.64; }
      else if (y < 0.75 || z > 34) { r = 1.06; g = 0.98; b = 0.78; }
      var shade = 0.76 + 0.24 * clamp((y + 0.2) / 5, 0, 1);
      col.setXYZ(i, r * shade, g * shade, b * shade);
    }
    col.needsUpdate = true;
  }

  function makeWater() {
    waterUni = { uTime: { value: 0 }, uShallow: { value: new THREE.Color(theme.waterS) }, uDeep: { value: new THREE.Color(theme.waterD) } };
    var mat = new THREE.ShaderMaterial({
      uniforms: waterUni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "uniform float uTime; varying vec3 vWorld; varying float vWave; void main(){ vec3 p=position; float w=sin(p.x*0.5+uTime*1.6)*0.15+sin(p.y*0.38+uTime*1.2)*0.09; p.z+=w; vWave=w; vec4 wp=modelMatrix*vec4(p,1.0); vWorld=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }",
      fragmentShader: "uniform vec3 uShallow; uniform vec3 uDeep; uniform float uTime; varying vec3 vWorld; varying float vWave; void main(){ float shore=length(vWorld.xz); float deep=smoothstep(48.0,74.0,shore); vec3 col=mix(uShallow,uDeep,deep); float spark=pow(max(0.0,sin(vWorld.x*1.6+vWorld.z*1.2+uTime*2.3)),16.0); float foam=smoothstep(54.0,60.0,shore)*(1.0-smoothstep(66.0,74.0,shore))*(0.4+0.3*sin(uTime*2.0+vWorld.x*0.6)); float pond=1.0-smoothstep(8.4,12.0,length(vWorld.xz-vec2(-28.0,4.0))); foam=max(foam, pond*smoothstep(8.0,10.4,length(vWorld.xz-vec2(-28.0,4.0)))*0.55); col+=spark*0.4+vWave*0.2; col=mix(col,vec3(0.94,0.98,1.0),clamp(foam,0.0,0.8)); float alpha=mix(0.38,0.8,deep); if(pond>0.2) alpha=0.42; gl_FragColor=vec4(col, alpha); }"
    });
    var ocean = new THREE.Mesh(new THREE.PlaneGeometry(168, 168, 64, 64), mat);
    ocean.rotation.x = -Math.PI / 2; ocean.position.y = 0.18; ocean.renderOrder = 2; world.add(ocean);
    var pond = new THREE.Mesh(new THREE.CircleGeometry(11.6, 40), mat);
    pond.rotation.x = -Math.PI / 2; pond.position.set(-28, 0.26, 4); pond.renderOrder = 2; world.add(pond);
    var under = mesh(new THREE.CircleGeometry(11.2, 28), std(tex.sand, { rough: 0.9 }), -28, -0.08, 4, world, false);
    under.rotation.x = -Math.PI / 2;
    ripple = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 22), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    ripple.rotation.x = -Math.PI / 2; ripple.visible = false; world.add(ripple);
  }

  function makeWaterfall() {
    var g = new THREE.Group();
    var rock = std(tex.stone, { rough: 0.94, bumpScale: 0.16 });
    [[-1.6, 2.2, -0.4, 1.05], [1.5, 2.05, -0.3, 0.95], [0, 4.0, -0.8, 1.2], [-1.0, 0.8, 0.5, 0.62], [1.1, 0.7, 0.55, 0.58]].forEach(function (p) {
      mesh(rockGeo(p[3]), rock, p[0], p[1], p[2], g).rotation.y = p[0];
    });
    fallUni = { uTime: { value: 0 } };
    var fallMat = new THREE.ShaderMaterial({
      uniforms: fallUni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform float uTime; varying vec2 vUv; void main(){ float flow=fract(vUv.y*3.2-uTime*0.9); float streak=smoothstep(0.2,0.7,sin(vUv.x*26.0+flow*7.0)*0.5+0.5); vec3 col=mix(vec3(0.5,0.8,0.94), vec3(0.92,0.98,1.0), streak); float edge=smoothstep(0.0,0.14,vUv.x)*smoothstep(1.0,0.86,vUv.x); gl_FragColor=vec4(col,(0.5+0.28*streak)*edge); }"
    });
    var fall = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 3.8, 1, 10), fallMat);
    fall.position.set(0, 2.3, 0.45); g.add(fall);
    var pool = new THREE.Mesh(new THREE.CircleGeometry(1.55, 22), new THREE.MeshStandardMaterial({ color: 0x4eb4d4, transparent: true, opacity: 0.6, roughness: 0.12, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.16, 1.2); g.add(pool);
    var mistGeo = new THREE.BufferGeometry(), arr = new Float32Array(36 * 3);
    for (var i = 0; i < 36; i++) { arr[i * 3] = (Math.random() - 0.5) * 1.8; arr[i * 3 + 1] = Math.random() * 1.4; arr[i * 3 + 2] = 0.9 + Math.random(); }
    mistGeo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    g.userData.mist = new THREE.Points(mistGeo, new THREE.PointsMaterial({ color: 0xf4fcff, size: 0.14, transparent: true, opacity: 0.7, depthWrite: false }));
    g.add(g.userData.mist);
    g.position.set(-36, Math.max(0.15, heightAt(-36, -2)), -2);
    world.add(g); world.userData.falls = g;
    addCollider(-37.4, -2.4, 1.3); addCollider(-34.6, -2.2, 1.2);
  }

  function makeTree(x, z, s) {
    var g = new THREE.Group();
    var bark = std(tex.bark, { rough: 0.9, bump: tex.barkBump, bumpScale: 0.12 });
    if (theme.id === "christmas") {
      mesh(lathe([[0.08 * s, 0], [0.22 * s, 0.2 * s], [0.16 * s, 1.3 * s], [0.1 * s, 1.7 * s]], 8), bark, 0, 0, 0, g);
      var needle = std(null, { color: 0x1f6b3a, rough: 0.78 });
      [[1.45, 1.7, 1.5], [1.15, 2.55, 1.35], [0.82, 3.35, 1.15], [0.48, 4.05, 0.9]].forEach(function (p) {
        mesh(lathe([[0.04, 0], [p[0] * s, 0.08 * s], [p[0] * 0.72 * s, p[2] * 0.45 * s], [0.06, p[2] * s]], 10), needle, 0, p[1] * s, 0, g);
      });
      mesh(lathe([[0.02, 0], [0.1 * s, 0.04], [0.02, 0.16 * s]], 8), std(null, { color: 0xffe14d, emissive: 0xaa8800, ei: 0.4 }), 0, 4.95 * s, 0, g, false);
      [[0.4, 2.1, 0.3, 0xe23b3b], [-0.35, 2.6, -0.25, 0x4db3ff], [0.2, 3.3, 0.28, 0xffe14d], [-0.22, 3.7, 0.2, 0xff7fbf]].forEach(function (o) {
        mesh(lathe([[0.01, -0.07 * s], [0.07 * s, 0], [0.02, 0.08 * s]], 8), std(null, { color: o[3], emissive: o[3], ei: 0.35 }), o[0] * s, o[1] * s, o[2] * s, g, false);
      });
    } else {
      mesh(lathe([[0.08 * s, 0], [0.32 * s, 0.1 * s], [0.22 * s, 1.4 * s], [0.12 * s, 2.4 * s]], 10), bark, 0, 0, 0, g);
      var foliage = new THREE.Group();
      var leafMat = std(tex.leaf, { rough: 0.76, alphaTest: 0.32, side: THREE.DoubleSide, bumpScale: 0.02 });
      leafMat.transparent = true;
      for (var i = 0; i < 28; i++) {
        var ang = i * 1.9, rad = (0.3 + (i % 5) * 0.16) * s;
        var card = mesh(new THREE.PlaneGeometry(1.0 * s, 0.72 * s), leafMat, Math.cos(ang) * rad, (2.3 + (i % 4) * 0.28) * s, Math.sin(ang) * rad, foliage, false);
        card.rotation.set(0.3, ang, 0.2); card.castShadow = true;
      }
      mesh(lathe([[0.04, -0.4 * s], [0.55 * s, -0.1 * s], [0.7 * s, 0.2 * s], [0.08, 0.55 * s]], 12), std(null, { color: theme.leaf, rough: 0.8 }), 0, 2.85 * s, 0, foliage);
      g.add(foliage); g.userData.foliage = foliage;
    }
    g.position.set(x, heightAt(x, z), z);
    themeBits.add(g); colliders.push({ x: x, z: z, r: 0.7 * s, tree: true });
  }

  function makeFlower(x, z, wilted) {
    var g = new THREE.Group();
    var stem = mesh(lathe([[0.02, 0], [0.028, 0.28], [0.016, 0.55]], 7), std(null, { color: wilted ? 0x8a7a3a : 0x3f9a45 }), 0, 0, 0, g);
    stem.rotation.z = wilted ? 0.5 : 0;
    var head = new THREE.Group(); head.position.y = 0.56; g.add(head);
    var petalMat = std(null, { color: wilted ? 0xb0a070 : 0xff7eb0, rough: 0.48 });
    for (var i = 0; i < 6; i++) {
      var p = mesh(lathe([[0.01, 0], [0.07, 0.04], [0.05, 0.12], [0.01, 0.16]], 7), petalMat, Math.cos(i) * 0.1, 0.02, Math.sin(i) * 0.1, head, false);
      p.scale.set(1, 0.45, 0.7); p.rotation.z = wilted ? 0.8 : 0.2;
    }
    mesh(lathe([[0.01, 0], [0.05, 0.02], [0.01, 0.06]], 8), std(null, { color: 0xffe14d, emissive: 0xaa8800, ei: 0.2 }), 0, 0.04, 0, head, false);
    g.position.set(x, heightAt(x, z), z);
    g.userData = { wilted: wilted, head: head, stem: stem };
    world.add(g); plants.push(g);
  }
  function bloomPlant(g) {
    if (!g.userData.wilted) return;
    g.userData.wilted = false;
    g.userData.stem.rotation.z = 0;
    g.userData.stem.material.color.setHex(0x3f9a45);
    g.userData.head.children.forEach(function (o) {
      if (o.material && o.material.color && o.material.color.getHex() === 0xb0a070) o.material.color.setHex(0xff7eb0);
      o.rotation.z = 0.15;
    });
    g.userData.head.scale.setScalar(1.2);
  }

  function gableRoof(w, d, rise) {
    var hw = w / 2, hd = d / 2;
    var pos = [-hw, 0, hd, hw, 0, hd, hw, rise, 0, -hw, rise, 0, hw, 0, -hd, -hw, 0, -hd, -hw, rise, 0, hw, rise, 0, -hw, 0, hd, -hw, rise, 0, -hw, 0, -hd, hw, 0, -hd, hw, rise, 0, hw, 0, hd];
    var uv = [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0.5, 1, 1, 0, 0, 0, 0.5, 1, 1, 0];
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 11, 12, 13]);
    geo.computeVertexNormals();
    return geo;
  }
  function gableEnd(width, rise) {
    var hw = width / 2, geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([-hw, 0, 0, hw, 0, 0, 0, rise, 0], 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    geo.computeVertexNormals();
    return geo;
  }

  function makeCabin() {
    var g = new THREE.Group();
    var bark = std(tex.bark, { rough: 0.88, bump: tex.barkBump, bumpScale: 0.1 });
    var wood = std(tex.wood, { rough: 0.76 });
    var roofMat = std(tex.roof, { rough: 0.66, bump: tex.roofBump, bumpScale: 0.14 });
    mesh(new THREE.BoxGeometry(6.6, 0.26, 5.0), std(tex.stone, { rough: 0.92 }), 0, 0.13, 0, g);
    for (var i = 0; i < 9; i++) {
      var y = 0.4 + i * 0.3;
      var front = mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.1, 8), bark, 0, y, 2.05, g); front.rotation.z = Math.PI / 2;
      if (y < 2.1) { front.scale.x = 0.4; front.position.x = -1.8; var fr = mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.1, 8), bark, 1.8, y, 2.05, g); fr.rotation.z = Math.PI / 2; fr.scale.x = 0.4; }
      var back = mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.1, 8), bark, 0, y, -2.05, g); back.rotation.z = Math.PI / 2;
      var left = mesh(new THREE.CylinderGeometry(0.15, 0.15, 4.2, 8), bark, -2.95, y, 0, g); left.rotation.x = Math.PI / 2;
      var right = mesh(new THREE.CylinderGeometry(0.15, 0.15, 4.2, 8), bark, 2.95, y, 0, g); right.rotation.x = Math.PI / 2;
    }
    var roofMesh = mesh(gableRoof(7.5, 5.7, 2.35), roofMat, 0, 2.92, 0, g);
    roofMesh.material = roofMat.clone(); roofMesh.material.side = THREE.DoubleSide;
    mesh(new THREE.BoxGeometry(7.6, 0.12, 0.22), roofMat, 0, 5.3, 0, g);
    var gMat = wood.clone(); gMat.side = THREE.DoubleSide;
    mesh(gableEnd(4.15, 2.2), gMat, 0, 2.92, 2.02, g);
    var gb = mesh(gableEnd(4.15, 2.2), gMat, 0, 2.92, -2.02, g); gb.rotation.y = Math.PI;
    if (theme.id === "christmas") {
      var sL = mesh(new THREE.BoxGeometry(7.3, 0.06, 2.9), std(tex.snow, { rough: 0.7 }), 0, 4.15, 1.25, g); sL.rotation.x = 0.7;
      var sR = mesh(new THREE.BoxGeometry(7.3, 0.06, 2.9), std(tex.snow, { rough: 0.7 }), 0, 4.15, -1.25, g); sR.rotation.x = -0.7;
    }
    for (var s = 0; s < 6; s++) mesh(new THREE.BoxGeometry(0.52, 0.26, 0.48), std(tex.stone), 2.05, 3.35 + s * 0.27, -0.65, g);
    mesh(new THREE.BoxGeometry(1.15, 2.0, 0.1), wood, 0, 1.18, 2.18, g);
    mesh(new THREE.BoxGeometry(1.32, 0.1, 0.14), wood, 0, 2.22, 2.22, g);
    [[-1.65, 1.82], [1.65, 1.82]].forEach(function (p) {
      mesh(new THREE.BoxGeometry(1.1, 1.0, 0.08), std(null, { color: 0xffe7a0, emissive: 0xffc86a, ei: 0.72, rough: 0.25 }), p[0], p[1], 2.16, g, false);
      mesh(new THREE.BoxGeometry(1.24, 0.08, 0.1), wood, p[0], 2.34, 2.22, g);
      mesh(new THREE.BoxGeometry(1.24, 0.08, 0.1), wood, p[0], 1.3, 2.22, g);
      mesh(new THREE.BoxGeometry(0.08, 1.08, 0.1), wood, p[0] - 0.56, 1.82, 2.22, g);
      mesh(new THREE.BoxGeometry(0.08, 1.08, 0.1), wood, p[0] + 0.56, 1.82, 2.22, g);
    });
    mesh(new THREE.BoxGeometry(6.4, 0.12, 1.7), wood, 0, 0.26, 3.05, g);
    mesh(new THREE.BoxGeometry(1.4, 0.1, 0.4), wood, 0, 0.14, 4.0, g);
    [[-2.7, 3.55], [2.7, 3.55]].forEach(function (p) { mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.1, 7), wood, p[0], 0.8, p[1], g); });
    mesh(new THREE.BoxGeometry(5.6, 0.07, 0.07), wood, 0, 1.28, 3.55, g);
    g.position.set(0, heightAt(0, 2.4), 2.4);
    world.add(g); addCollider(0, 2.4, 3.4);
  }

  function makeDock() {
    var wood = std(tex.wood, { rough: 0.78 });
    for (var i = 0; i < 10; i++) {
      var x = -16.1 - i * 1.05;
      mesh(new THREE.BoxGeometry(0.96, 0.1, 2.3), wood, x, 1.22, 4);
      mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.6, 8), std(tex.bark, { rough: 0.9 }), x, 0.42, 2.95);
      mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.6, 8), std(tex.bark, { rough: 0.9 }), x, 0.42, 5.05);
    }
    mesh(new THREE.BoxGeometry(10.4, 0.07, 0.07), wood, -20.8, 1.68, 2.9);
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 7), wood, -16.2, 1.9, 2.75);
    mesh(lathe([[0.02, 0], [0.12, 0.05], [0.13, 0.16], [0.04, 0.26]], 10), std(null, { color: 0xffe7a0, emissive: 0xffc86a, ei: 0.75 }), -16.2, 2.62, 2.75, world, false);
    var rope = mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 14), std(null, { color: 0xc2a36a }), -17.4, 1.4, 2.9);
    rope.rotation.x = Math.PI / 2;
  }

  function makeZipTower(x, z, top) {
    var g = new THREE.Group();
    var wood = std(tex.wood, { rough: 0.8 });
    var ground = baseHeight(x, z + 9);
    for (var s = 0; s < 10; s++) {
      var t = (s + 0.5) / 10;
      mesh(new THREE.BoxGeometry(2.3, 0.12, 0.82), wood, 0, ground + (top - ground) * t, 9 - t * 9, g);
    }
    [[-1.25, -1.05], [1.25, -1.05], [-1.25, 1.05], [1.25, 1.05]].forEach(function (p) {
      mesh(new THREE.CylinderGeometry(0.14, 0.18, top + 0.3, 8), std(tex.bark, { rough: 0.9 }), p[0], top / 2, p[1], g);
    });
    mesh(new THREE.BoxGeometry(3.1, 0.14, 2.9), wood, 0, top, 0, g);
    mesh(new THREE.BoxGeometry(3.1, 0.07, 0.07), wood, 0, top + 0.65, 1.4, g);
    mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.0, 8), wood, 0, top + 1.1, 0, g);
    g.position.set(x, 0, z); world.add(g);
  }

  function eyePair(parent, x, y, z, s) {
    [-1, 1].forEach(function (side) {
      mesh(lathe([[0.01, -0.045 * s], [0.05 * s, 0], [0.015, 0.045 * s]], 8), std(null, { color: 0xffffff, rough: 0.25 }), x, y, z + side * 0.12 * s, parent, false);
      mesh(lathe([[0.006, -0.02 * s], [0.024 * s, 0], [0.008, 0.02 * s]], 8), std(null, { color: 0x1a1a22 }), x + 0.035 * s, y, z + side * 0.12 * s, parent, false);
    });
  }
  function limb(parent, mat, x, y, z, len, r) {
    var g = new THREE.Group(); g.position.set(x, y, z);
    mesh(lathe([[r * 0.65, 0], [r, -len * 0.2], [r * 0.7, -len * 0.75], [r * 0.85, -len]], 8), mat, 0, 0, 0, g);
    mesh(lathe([[0.02, 0], [r * 1.1, -0.02], [0.02, -0.08]], 7), mat, 0.05, -len, 0, g).rotation.z = 1.15;
    parent.add(g); return g;
  }
  function makeDino(kind, x, z, color) {
    var g = new THREE.Group();
    var skin = std(null, { color: color, rough: 0.58 });
    var belly = std(null, { color: 0xf0e2b0, rough: 0.62 });
    var body = mesh(lathe([[0.12, -1.15], [0.42, -0.9], [0.5, -0.25], [0.46, 0.35], [0.28, 0.85], [0.08, 1.05]], 16), skin, -0.05, 1.35, 0, g);
    body.rotation.z = Math.PI / 2; body.scale.set(1, 1.05, 0.82);
    mesh(lathe([[0.05, -0.55], [0.24, -0.2], [0.22, 0.25], [0.06, 0.5]], 12), belly, 0.02, 1.08, 0, g).rotation.z = Math.PI / 2;
    var neck = mesh(lathe([[0.14, 0], [0.18, 0.35], [0.13, 0.7]], 12), skin, 0.72, 1.62, 0, g); neck.rotation.z = -0.55;
    var head = new THREE.Group(); head.position.set(1.15, 2.15, 0); g.add(head);
    var skull = mesh(lathe([[0.07, -0.22], [0.26, -0.08], [0.28, 0.12], [0.16, 0.32], [0.04, 0.42]], 14), skin, 0.02, 0.06, 0, head);
    skull.rotation.z = Math.PI / 2; skull.scale.set(1.35, 0.95, 0.85);
    var snout = mesh(lathe([[0.05, 0], [0.16, 0.12], [0.12, 0.32], [0.03, 0.42]], 10), skin, 0.28, -0.02, 0, head); snout.rotation.z = -Math.PI / 2;
    var jaw = mesh(lathe([[0.03, 0], [0.1, 0.1], [0.08, 0.28], [0.02, 0.36]], 10), skin, 0.26, -0.16, 0, head); jaw.rotation.z = -Math.PI / 2;
    eyePair(head, 0.08, 0.16, 0, 1.15);
    var tail = new THREE.Group(); tail.position.set(-1.15, 1.28, 0); g.add(tail);
    var tailMesh = mesh(lathe([[0.2, 0], [0.14, -0.55], [0.07, -1.15], [0.025, -1.7]], 12), skin, 0, 0, 0, tail);
    tailMesh.rotation.z = Math.PI / 2; tailMesh.rotation.y = 0.15;
    var legs = [];
    if (kind === "tri") {
      legs.push(limb(g, skin, -0.32, 0.9, 0.3, 0.72, 0.13), limb(g, skin, -0.32, 0.9, -0.3, 0.72, 0.13), limb(g, skin, 0.38, 0.9, 0.3, 0.72, 0.13), limb(g, skin, 0.38, 0.9, -0.3, 0.72, 0.13));
      mesh(lathe([[0.05, -0.12], [0.4, 0], [0.5, 0.22], [0.08, 0.42]], 12), std(null, { color: 0xe8c878 }), 0.95, 1.85, 0, g);
      [[1.4, 1.95, 0], [1.2, 1.82, 0.2], [1.2, 1.82, -0.2]].forEach(function (p) { mesh(lathe([[0.035, 0], [0.04, 0.16], [0.01, 0.34]], 7), std(null, { color: 0xf4e6c0 }), p[0], p[1], p[2], g).rotation.z = -1.1; });
    } else {
      legs.push(limb(g, skin, -0.12, 1.0, 0.28, 0.9, 0.15), limb(g, skin, -0.12, 1.0, -0.28, 0.9, 0.15));
      var a1 = limb(g, skin, 0.42, 1.28, 0.26, 0.3, 0.055); a1.rotation.z = 0.9;
      var a2 = limb(g, skin, 0.42, 1.28, -0.26, 0.3, 0.055); a2.rotation.z = 0.9;
      legs.push(a1, a2);
    }
    g.scale.setScalar(1.45);
    g.position.set(x, heightAt(x, z), z);
    g.userData = { kind: kind, legs: legs, tail: tail, head: head, jaw: jaw, phase: Math.random() * 6, happy: 0, homeX: x, homeZ: z };
    world.add(g); animals.push(g);
  }
  function makeAnimal(kind, x, z) {
    var g = new THREE.Group();
    var cols = { deer: 0xc48a4a, duck: 0xf2d24a, rabbit: 0xefe4d6, turkey: 0xa86a32, bear: 0x8a5a32 };
    var skin = std(null, { color: cols[kind] || 0xaa7744, rough: 0.68 });
    var body = mesh(lathe([[0.05, -0.4], [0.28, -0.22], [0.34, 0.08], [0.22, 0.32], [0.05, 0.44]], 12), skin, 0, kind === "bear" ? 0.85 : 0.7, 0, g);
    body.rotation.z = Math.PI / 2;
    if (kind === "bear") body.scale.set(1.15, 1.2, 1.1);
    var head = new THREE.Group(); head.position.set(0.46, kind === "bear" ? 1.15 : 0.98, 0); g.add(head);
    mesh(lathe([[0.04, -0.14], [0.17, -0.06], [0.18, 0.08], [0.04, 0.2]], 10), skin, 0, 0, 0, head).rotation.z = Math.PI / 2;
    eyePair(head, 0.06, 0.05, 0, 0.85);
    var ears = [];
    if (kind === "deer") {
      ears.push(mesh(lathe([[0.025, 0], [0.045, 0.16], [0.01, 0.28]], 7), skin, 0.0, 0.14, 0.1, head));
      ears.push(mesh(lathe([[0.025, 0], [0.045, 0.16], [0.01, 0.28]], 7), skin, 0.0, 0.14, -0.1, head));
    }
    if (kind === "rabbit") {
      ears.push(mesh(lathe([[0.025, 0], [0.05, 0.2], [0.02, 0.42]], 8), skin, -0.02, 0.14, 0.08, head));
      ears.push(mesh(lathe([[0.025, 0], [0.05, 0.2], [0.02, 0.42]], 8), skin, -0.02, 0.14, -0.08, head));
    }
    if (kind === "duck" || kind === "turkey") mesh(lathe([[0.015, 0], [0.045, 0.08], [0.012, 0.18]], 7), std(null, { color: 0xff9a3a }), 0.2, -0.02, 0, head).rotation.z = -Math.PI / 2;
    var legs = [], legLen = kind === "deer" ? 0.52 : kind === "bear" ? 0.42 : 0.32;
    legs.push(limb(g, skin, -0.12, legLen + 0.06, 0.13, legLen, 0.045), limb(g, skin, -0.12, legLen + 0.06, -0.13, legLen, 0.045), limb(g, skin, 0.15, legLen + 0.06, 0.13, legLen, 0.045), limb(g, skin, 0.15, legLen + 0.06, -0.13, legLen, 0.045));
    g.position.set(x, heightAt(x, z), z);
    g.userData = { kind: kind, legs: legs, head: head, ears: ears, phase: Math.random() * 6, happy: 0, homeX: x, homeZ: z };
    world.add(g); animals.push(g);
  }
  function makeFish(x, z, color) {
    var g = new THREE.Group();
    var skin = std(null, { color: color, rough: 0.3, metal: 0.1 });
    mesh(lathe([[0.02, -0.3], [0.11, -0.12], [0.13, 0.08], [0.03, 0.3]], 10), skin, 0, 0, 0, g).rotation.z = Math.PI / 2;
    var tail = mesh(lathe([[0.01, 0], [0.11, 0.05], [0.02, 0.16]], 6), skin, -0.32, 0, 0, g); tail.rotation.z = Math.PI / 2; tail.scale.set(1, 1.3, 0.28);
    mesh(lathe([[0.006, -0.016], [0.024, 0], [0.008, 0.018]], 6), std(null, { color: 0x111111 }), 0.18, 0.04, 0.08, g, false);
    g.scale.setScalar(2.6);
    g.position.set(x, 0.1, z);
    g.userData = { a: Math.random() * 6, r: 1.5 + Math.random() * 2.2, tail: tail };
    world.add(g); fishies.push(g);
  }
  function makeEgg(egg) {
    var g = new THREE.Group();
    mesh(lathe([[0.02, -0.42], [0.2, -0.3], [0.3, -0.02], [0.26, 0.22], [0.12, 0.42], [0.02, 0.52]], 18), std(tex.egg, { rough: 0.4, emissive: theme.egg, ei: 0.14 }), 0, 0, 0, g);
    g.userData.egg = egg; themeBits.add(g); eggMeshes.push(g);
    g.position.set(egg.x, heightAt(egg.x, egg.z) + 0.52, egg.z);
    return g;
  }

  function makeTools() {
    toolRoot = new THREE.Group();
    camera.add(toolRoot);
    scene.add(camera);
    var wood = std(tex.wood, { rough: 0.7 });
    var basket = new THREE.Group(); basket.name = "basket";
    mesh(lathe([[0.02, 0], [0.15, 0.02], [0.19, 0.1], [0.17, 0.22]], 12), std(tex.wood, { rough: 0.8, color: 0xe0b070 }), 0, 0, 0, basket, false);
    mesh(new THREE.TorusGeometry(0.16, 0.016, 6, 14), std(null, { color: 0x8a5a2a }), 0, 0.22, 0, basket, false).rotation.x = Math.PI / 2;
    toolRoot.add(basket);
    var spray = new THREE.Group(); spray.name = "spray"; spray.visible = false;
    mesh(lathe([[0.02, 0], [0.09, 0.02], [0.1, 0.18], [0.04, 0.3]], 12), std(null, { color: 0x3aa0e8, rough: 0.35 }), 0, 0, 0, spray, false);
    mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.16, 8), std(null, { color: 0xd5dde4, metal: 0.4, rough: 0.28 }), 0.1, 0.24, 0, spray, false).rotation.z = -1.1;
    toolRoot.add(spray);
    var rod = new THREE.Group(); rod.name = "rod"; rod.visible = false;
    mesh(lathe([[0.016, 0], [0.024, 0.4], [0.016, 1.05], [0.008, 1.45]], 8), wood, 0.0, -0.08, 0, rod, false).rotation.z = -0.42;
    mesh(lathe([[0.02, 0], [0.045, 0.04], [0.03, 0.12]], 8), std(null, { color: 0x333840 }), 0, 0, 0, rod, false);
    mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 10), std(null, { color: 0xc5ccd2, metal: 0.5 }), 0.05, 0.05, 0.03, rod, false);
    toolRoot.add(rod);
    var glass = new THREE.Group(); glass.name = "glass"; glass.visible = false;
    mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 16), std(null, { color: 0xd4af37, metal: 0.6, rough: 0.28 }), 0.02, 0.08, 0, glass, false);
    mesh(new THREE.CircleGeometry(0.11, 16), new THREE.MeshStandardMaterial({ color: 0xc8f0ff, transparent: true, opacity: 0.3, roughness: 0.05 }), 0.02, 0.08, 0.01, glass, false);
    mesh(lathe([[0.015, 0], [0.018, 0.22]], 8), wood, 0.02, -0.16, 0, glass, false);
    toolRoot.add(glass);
    rod.scale.setScalar(1.35);
    spray.scale.setScalar(1.2);
    toolRoot.position.set(0.4, -0.28, -0.6);
    toolRoot.scale.setScalar(1.0);
    for (var i = 0; i < 16; i++) {
      var d = mesh(lathe([[0.006, 0], [0.022, 0.02], [0.008, 0.045]], 6), new THREE.MeshStandardMaterial({ color: 0x9fe4ff, transparent: true, opacity: 0.82, roughness: 0.1 }), 0, -30, 0, world, false);
      d.visible = false; sprayPool.push({ mesh: d, t: 0, vx: 0, vy: 0, vz: 0 });
    }
  }
  function setTool(name) {
    tool = name;
    if (toolRoot) ["basket", "spray", "rod", "glass"].forEach(function (n) { var o = toolRoot.getObjectByName(n); if (o) o.visible = n === name; });
    document.querySelectorAll(".toolBtn").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tool") === name); });
    tracks.forEach(function (tr) { tr.material.emissiveIntensity = name === "glass" ? 0.95 : 0.32; });
  }

  function eggList() {
    var spots = (S.eggRound % 2) ? EGG_SPOTS_B : EGG_SPOTS;
    return spots.map(function (p, i) { return { id: "e" + S.eggRound + "_" + i, x: p[0], z: p[1], i: i }; });
  }
  function eggFound(id) { return S.eggs.indexOf(id) >= 0; }
  function placeEggs() {
    eggMeshes.forEach(function (m) { if (m.parent) m.parent.remove(m); });
    eggMeshes = [];
    eggList().forEach(function (e) { if (!eggFound(e.id)) makeEgg(e); });
  }

  function buildWorld() {
    colliders = []; animals = []; fishies = []; plants = []; tracks = [];
    makeTerrain(); makeWater(); makeWaterfall(); makeCabin(); makeDock();
    TREE_SPOTS.forEach(function (p, i) { makeTree(p[0], p[1], 0.95 + (i % 3) * 0.1); });
    [[-3.5, 11], [2.5, 12], [4.5, 9], [-1.5, 9], [1, 8]].forEach(function (p) { makeFlower(p[0], p[1], !S.bloomed); });
    [[-6, 14], [9, 7], [20, 3], [-16, 1], [5, 24]].forEach(function (p, i) {
      mesh(rockGeo(0.55 + (i % 3) * 0.08), std(tex.stone, { rough: 0.95 }), p[0], heightAt(p[0], p[1]) + 0.2, p[1]);
      addCollider(p[0], p[1], 0.6);
    });
    var wood = std(tex.wood, { rough: 0.8 });
    mesh(new THREE.BoxGeometry(1.6, 0.1, 0.48), wood, 12, heightAt(12, 33.2) + 0.42, 33.2);
    mesh(new THREE.BoxGeometry(1.6, 0.38, 0.08), wood, 12, heightAt(12, 33.2) + 0.68, 32.98);
    for (var t = 0; t < 8; t++) {
      var tx = 18 + t * 1.9, tz = 6 + Math.sin(t) * 0.5;
      var pad = mesh(lathe([[0.02, 0], [0.11, 0.02], [0.08, 0.05]], 8), std(null, { color: 0xfff1a0, emissive: 0x886600, ei: 0.32 }), tx, heightAt(tx, tz) + 0.04, tz, world, false);
      pad.scale.set(1.15, 0.35, 0.8); tracks.push(pad);
    }
    makeAnimal("deer", 30, 4); makeAnimal("duck", 24, 10); makeAnimal("bear", 34, 8);
    makeAnimal("turkey", 28, 12); makeAnimal("rabbit", 26, 8);
    makeDino("trex", 4.6, 12.4, 0x4caf50); makeDino("tri", 23.5, 1.2, 0xd2a15a); makeDino("trex", 32, -2, 0x3f9a48);
    makeFish(-22.6, 4.3, 0x2f8fe0); makeFish(-24.2, 5.0, 0xffc43a); makeFish(-23.4, 3.4, 0xff6b6b); makeFish(-25.6, 4.5, 0x5ec8f0);
    ZIPS.forEach(function (zp) {
      makeZipTower(zp.ax, zp.az, zp.ah); makeZipTower(zp.bx, zp.bz, zp.bh);
      var a = new THREE.Vector3(zp.ax, zp.ah + 2.0, zp.az), b = new THREE.Vector3(zp.bx, zp.bh + 2.0, zp.bz);
      var cable = mesh(new THREE.CylinderGeometry(0.035, 0.035, a.distanceTo(b), 6), std(null, { color: 0xffe066, emissive: 0x665500, ei: 0.2 }), 0, 0, 0);
      cable.position.copy(a.clone().add(b).multiplyScalar(0.5));
      cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    });
    avatar = new THREE.Group();
    mesh(lathe([[0.02, -0.2], [0.18, 0], [0.06, 0.2]], 10), std(null, { color: 0xf6d2b0 }), 0, 1.46, 0, avatar);
    mesh(lathe([[0.16, 0], [0.22, 0.4], [0.14, 0.68]], 10), std(null, { color: 0x3a7bd5 }), 0, 0.72, 0, avatar);
    avatar.visible = false; world.add(avatar);
    placeEggs();
  }

  function rebuildTheme() {
    while (themeBits.children.length) themeBits.remove(themeBits.children[0]);
    colliders = colliders.filter(function (c) { return !c.tree; });
    snow = null;
    TREE_SPOTS.forEach(function (p, i) { makeTree(p[0], p[1], 0.95 + (i % 3) * 0.1); });
    if (theme.id === "christmas") {
      var snowPal = std(tex.snow, { rough: 0.72 });
      mesh(lathe([[0.08, 0], [0.42, 0.12], [0.38, 0.7], [0.22, 1.05], [0.06, 1.2]], 14), snowPal, 4.2, heightAt(4.2, 12), 12, themeBits);
      mesh(lathe([[0.05, 0], [0.28, 0.08], [0.24, 0.38], [0.06, 0.52]], 14), snowPal, 4.2, heightAt(4.2, 12) + 1.05, 12, themeBits);
      mesh(lathe([[0.02, 0], [0.08, 0.04], [0.02, 0.1]], 8), std(null, { color: 0x2a2118 }), 4.08, heightAt(4.2, 12) + 1.38, 12.22, themeBits, false);
      mesh(lathe([[0.02, 0], [0.08, 0.04], [0.02, 0.1]], 8), std(null, { color: 0x2a2118 }), 4.32, heightAt(4.2, 12) + 1.38, 12.22, themeBits, false);
      var geo = new THREE.BufferGeometry(), arr = new Float32Array(180 * 3);
      for (var s = 0; s < 180; s++) { arr[s * 3] = (Math.random() - 0.5) * 80; arr[s * 3 + 1] = Math.random() * 22; arr[s * 3 + 2] = (Math.random() - 0.5) * 80; }
      geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
      snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.85 }));
      themeBits.add(snow);
    }
    placeEggs();
    if (world.userData.terrain) {
      world.userData.terrain.material.map = theme.id === "christmas" ? tex.snow : tex.grass;
      world.userData.terrain.material.needsUpdate = true;
      paintTerrain(world.userData.terrain);
    }
    if (waterUni) { waterUni.uShallow.value.set(theme.waterS); waterUni.uDeep.value.set(theme.waterD); }
    scene.fog = new THREE.Fog(theme.fog, 40, 128);
  }

  function audio() {
    if (!audioCtx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
    if (audioCtx && audioCtx.state === "suspended") { try { audioCtx.resume(); } catch (e) {} }
    startAmbience();
    return audioCtx;
  }
  function startAmbience() {
    var a = audioCtx; if (!a || ambGain) return;
    try {
      var buffer = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), data = buffer.getChannelData(0);
      for (var i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
      var src = a.createBufferSource(); src.buffer = buffer; src.loop = true;
      var filter = a.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 460;
      ambGain = a.createGain(); ambGain.gain.value = 0.028 * (S.comfort.sfx / 100);
      src.connect(filter); filter.connect(ambGain); ambGain.connect(a.destination); src.start();
      var o1 = a.createOscillator(), o2 = a.createOscillator();
      o1.frequency.value = 196; o2.frequency.value = 247;
      musicGain = a.createGain(); musicGain.gain.value = 0.01 * (S.comfort.music / 100);
      o1.connect(musicGain); o2.connect(musicGain); musicGain.connect(a.destination); o1.start(); o2.start();
    } catch (e) {}
  }
  function syncAudio() {
    if (ambGain) ambGain.gain.value = 0.028 * (S.comfort.sfx / 100);
    if (musicGain) musicGain.gain.value = 0.01 * (S.comfort.music / 100);
  }
  function beep(freq, dur) {
    if (!S.comfort.sfx) return;
    var a = audio(); if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.value = freq; g.gain.value = 0.034 * (S.comfort.sfx / 100);
      o.connect(g); g.connect(a.destination); o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + (dur || 0.16));
      o.stop(a.currentTime + (dur || 0.16) + 0.02);
    } catch (e) {}
  }
  function speak(text) {
    lastSay = text; spoken.push(text);
    if (!S.comfort.speak) return;
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.rate = 0.86; u.pitch = 1.05; u.lang = "en-US";
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function levelInfo(xp) {
    var cur = TITLES[0], next = TITLES[1];
    for (var i = 0; i < TITLES.length; i++) if (xp >= TITLES[i].xp) { cur = TITLES[i]; next = TITLES[i + 1] || null; }
    return { cur: cur, next: next };
  }
  function refreshHud() {
    var info = levelInfo(S.xp);
    $("levelName").textContent = "Level " + info.cur.lv + " · " + info.cur.name;
    var span = info.next ? (info.next.xp - info.cur.xp) : 1;
    $("xpFill").style.width = Math.round(clamp((info.next ? S.xp - info.cur.xp : 1) / span, 0, 1) * 100) + "%";
    $("eggCount").textContent = S.eggs.length + "/12";
    $("themeBtn").textContent = S.themePref === "auto" ? "Auto" : theme.name;
  }
  function addXp(n, why) {
    var before = levelInfo(S.xp).cur.lv;
    S.xp += n; save(); refreshHud();
    if (why) toast("+" + n + " stars! " + why);
    var after = levelInfo(S.xp).cur;
    if (after.lv > before) {
      if ($("ovEgg").classList.contains("open")) pendingLevel = after;
      else levelUp(after);
    }
  }
  function levelUp(info) {
    S.hat = Math.min(6, info.lv - 1); save(); refreshHud();
    $("lvlTitle").textContent = "Level " + info.lv + "!";
    $("lvlText").textContent = "You are now " + article(info.name) + " " + info.name + "!";
    $("ovLevel").classList.add("open"); burstConfetti();
    beep(523, 0.14); setTimeout(function () { beep(659, 0.14); }, 120); setTimeout(function () { beep(784, 0.22); }, 240);
    speak("Level up! You are now " + article(info.name) + " " + info.name + "!");
  }
  function toast(msg) { var h = $("hintBar"); h.textContent = msg; h.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { h.classList.remove("show"); }, 2600); }
  function overlayOpen() { return !!document.querySelector(".overlay.open"); }

  function applyTheme(id, persist) {
    if (id === "auto") { S.themePref = "auto"; theme = THEMES[autoThemeId()]; }
    else if (THEMES[id]) { S.themePref = id; theme = THEMES[id]; }
    if (persist !== false) save();
    $("greet").textContent = theme.greet; $("greet").classList.add("show");
    setTimeout(function () { $("greet").classList.remove("show"); }, 4000);
    refreshHud();
    makeTextures();
    if (themeBits.parent) rebuildTheme();
  }

  function findNear() {
    var best = null, bd = 3.6;
    eggList().forEach(function (e) {
      if (eggFound(e.id)) return;
      var d = dist2(player.x, player.z, e.x, e.z);
      if (d < bd) { bd = d; best = { type: "egg", egg: e, label: "Collect" }; }
    });
    ZIPS.forEach(function (z) {
      var d1 = dist2(player.x, player.z, z.ax, z.az), d2 = dist2(player.x, player.z, z.bx, z.bz);
      if (d1 < 3.2 && d1 < bd) { bd = d1; best = { type: "zip", zip: z, fromA: true, label: "Zip" }; }
      if (d2 < 3.2 && d2 < bd) { bd = d2; best = { type: "zip", zip: z, fromA: false, label: "Zip" }; }
    });
    if (onDock(player.x, player.z) || dist2(player.x, player.z, -20, 4) < 3.4) best = { type: "fish", label: "Fish" };
    if (dist2(player.x, player.z, 26, 6) < 5.2) best = { type: "hunt", label: "Track" };
    plants.forEach(function (p) { if (p.userData.wilted && dist2(player.x, player.z, p.position.x, p.position.z) < 2.6) best = { type: "plant", plant: p, label: "Water" }; });
    animals.forEach(function (a) { if (dist2(player.x, player.z, a.position.x, a.position.z) < 2.8) best = { type: "animal", animal: a, label: "Hello" }; });
    return best;
  }
  function visitAreas() {
    AREAS.forEach(function (a) {
      if (dist2(player.x, player.z, a.x, a.z) < a.r && !S.areas[a.id]) {
        S.areas[a.id] = 1; save(); addXp(10, "You explored " + a.name + "!"); speak("You found " + a.name + "!");
      }
    });
  }
  function collectEgg(egg) {
    if (!egg || eggFound(egg.id)) return;
    S.eggs.push(egg.id); save(); refreshHud();
    heldEgg = { t: 0, x: egg.x, y: heightAt(egg.x, egg.z) + 0.5, z: egg.z, mesh: makeEgg(egg) };
    placeEggs();
    var facts = HOLIDAY_FACTS[theme.id] || [];
    var fact = (facts.length && egg.i % 2 === 0) ? facts[egg.i % facts.length] : FACTS[egg.i % FACTS.length];
    $("eggTitle").textContent = "You found an egg!";
    $("eggFact").textContent = fact + " You earned 25 explorer stars!";
    $("ovEgg").classList.add("open");
    beep(660, 0.12); speak("You found an egg! " + fact); addXp(25);
    if (S.eggs.length >= 12) setTimeout(function () { $("ovDoneEggs").classList.add("open"); }, 400);
  }
  function startZip(z, fromA) { if (riding) return; riding = { z: z, t: 0, fromA: fromA, born: performance.now() }; beep(740, 0.18); speak("Zip line! Wheee!"); toast("Zip line! Hold on!"); }
  function finishZip() {
    if (!riding) return;
    var z = riding.z, fromA = riding.fromA;
    player.x = fromA ? z.bx : z.ax; player.z = fromA ? z.bz : z.az; player.y = heightAt(player.x, player.z);
    if (!S.zips[z.id]) { S.zips[z.id] = 1; addXp(20, "You rode the " + z.name + "!"); } else addXp(8, "Wheee! Nice zip!");
    riding = null; save(); speak("Nice ride!");
  }
  function openFish() {
    setTool("rod");
    bobber = { t: 0 };
    if (ripple) { ripple.visible = true; ripple.position.set(player.x - Math.sin(camYaw) * 3.2, 0.3, player.z - Math.cos(camYaw) * 3.2); ripple.material.opacity = 0.8; }
    var r = FISH_ROUNDS[fishRound % FISH_ROUNDS.length];
    $("fishAsk").textContent = r.ask; $("fishHint").textContent = "Tap the fish that matches.";
    var box = $("fishChoices"); box.innerHTML = "";
    r.opts.forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.className = "choice"; b.innerHTML = "<small>" + o + "</small>";
      b.addEventListener("click", function () { pickFish(r, o, b); }); box.appendChild(b);
    });
    $("ovFish").classList.add("open"); speak(r.ask); beep(420, 0.12);
  }
  function pickFish(r, val, btn) {
    if (val === r.ans) {
      btn.classList.add("hit"); $("fishHint").textContent = "Splash! You caught it! Great job!";
      beep(700, 0.14); S.fish += 1; save(); addXp(15, "You caught the right fish!"); speak("Splash! You caught it!");
      fishRound += 1; setTimeout(function () { if ($("ovFish").classList.contains("open")) openFish(); }, 1100);
    } else { btn.classList.add("miss"); $("fishHint").textContent = "Almost! " + r.ask; speak("Almost! " + r.ask); }
  }
  function openHunt() {
    setTool("glass");
    var r = HUNT_ROUNDS[huntRound % HUNT_ROUNDS.length];
    $("huntAsk").textContent = r.ask; $("huntHint").textContent = "Look carefully, explorer.";
    var box = $("huntChoices"); box.innerHTML = "";
    r.opts.forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.className = "choice"; b.innerHTML = "<small>" + o[1] + "</small>";
      b.addEventListener("click", function () { pickHunt(r, o[0], b); }); box.appendChild(b);
    });
    $("ovHunt").classList.add("open"); speak(r.ask);
  }
  function pickHunt(r, val, btn) {
    if (val === r.ans) {
      btn.classList.add("hit"); $("huntHint").textContent = r.fact;
      S.hunt += 1; if (S.badges.indexOf(r.ans) < 0) S.badges.push(r.ans); save();
      addXp(15, "You earned a tracker badge!"); speak("You found it! " + r.fact);
      huntRound += 1; setTimeout(function () { if ($("ovHunt").classList.contains("open")) openHunt(); }, 1500);
    } else { btn.classList.add("miss"); $("huntHint").textContent = r.hint; speak("Good try! " + r.hint); }
  }
  function sprayWater() {
    setTool("spray");
    var fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
    sprayPool.forEach(function (d, i) {
      d.t = 0.01 + i * 0.012; d.mesh.visible = true;
      d.mesh.position.set(player.x + fx * 0.7, player.y + 1.25, player.z + fz * 0.7);
      d.vx = fx * 3.4 + (Math.random() - 0.5); d.vy = 1.1; d.vz = fz * 3.4 + (Math.random() - 0.5);
    });
    beep(380, 0.1);
    var watered = false;
    plants.forEach(function (p) { if (p.userData.wilted && dist2(player.x, player.z, p.position.x, p.position.z) < 3.4) { bloomPlant(p); watered = true; } });
    if (watered) { S.bloomed = true; save(); addXp(12, "The flowers bloomed!"); speak("The flowers are blooming!"); toast("The wilted flowers bloomed!"); }
  }
  function act() {
    if (!started || riding) return;
    near = findNear();
    if (!near) { if (tool === "spray") { sprayWater(); return; } speak("Walk up to an egg, a zip line, the fishing dock, or the nature trail."); toast("Walk up to something fun!"); return; }
    if (near.type === "egg") collectEgg(near.egg);
    else if (near.type === "zip") startZip(near.zip, near.fromA);
    else if (near.type === "fish") openFish();
    else if (near.type === "hunt") openHunt();
    else if (near.type === "plant") sprayWater();
    else if (near.type === "animal") { near.animal.userData.happy = 1.4; speak("Hello, friend!"); beep(620, 0.1); }
  }
  function goCove() {
    player.x = 12; player.z = 34; player.y = heightAt(12, 34); camYaw = 0.5; camPitch = 0.04;
    $("ovSettings").classList.remove("open");
    speak("This is the Calming Cove. You can rest here."); toast("Calming Cove");
  }
  function burstConfetti() {
    if (S.comfort.fx === "calm") { confetti = []; return; }
    confetti = [];
    for (var i = 0; i < 64; i++) confetti.push({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - 0.5) * 360, vy: -80 - Math.random() * 220, c: ["#ffd447", "#ff7fbf", "#4db3ff", "#43e0a0"][i % 4], r: 4, life: 1.4 });
  }
  function drawConfetti(dt) {
    cctx.clearRect(0, 0, innerWidth, innerHeight);
    confetti.forEach(function (p) { p.life -= dt; p.vy += 340 * dt; p.x += p.vx * dt; p.y += p.vy * dt; cctx.fillStyle = p.c; cctx.fillRect(p.x, p.y, p.r, p.r * 1.3); });
    confetti = confetti.filter(function (p) { return p.life > 0; });
  }
  function updateCamera(t) {
    var bob = (S.comfort.bob && player.speed > 0.4) ? Math.sin(t * 9) * 0.03 : 0;
    if (thirdPerson) {
      camera.position.set(player.x + Math.sin(camYaw) * 6.4, player.y + 3.3, player.z + Math.cos(camYaw) * 6.4);
      camera.lookAt(player.x, player.y + 1.3, player.z);
      if (avatar) { avatar.visible = true; avatar.position.set(player.x, player.y, player.z); avatar.rotation.y = camYaw; }
      if (toolRoot) toolRoot.visible = false;
    } else {
      var eyeY = player.y + EYE + bob + (riding ? 0.28 : 0);
      var ahead = riding ? 1.15 : 0;
      var cx = player.x - Math.sin(camYaw) * ahead, cz = player.z - Math.cos(camYaw) * ahead;
      camera.position.set(cx, eyeY, cz);
      var cp = Math.cos(camPitch), sp = Math.sin(camPitch);
      camera.lookAt(cx - Math.sin(camYaw) * cp, eyeY - sp, cz - Math.cos(camYaw) * cp);
      if (avatar) avatar.visible = false;
      if (toolRoot) toolRoot.visible = true;
    }
  }

  function step() {
    var dt = Math.min(0.05, clock.getDelta());
    var t = clock.elapsedTime;
    frames += 1;
    if (waterUni) waterUni.uTime.value = t;
    if (fallUni) fallUni.uTime.value = t;
    if (started && !overlayOpen() && !riding) {
      var ix = 0, iz = 0;
      if (keys.KeyA) ix -= 1; if (keys.KeyD) ix += 1;
      if (keys.ArrowUp || keys.KeyW) iz -= 1; if (keys.ArrowDown || keys.KeyS) iz += 1;
      if (keys.ArrowLeft) camYaw += dt * 1.5; if (keys.ArrowRight) camYaw -= dt * 1.5;
      ix += stick.dx; iz += stick.dy;
      var mag = Math.hypot(ix, iz); if (mag > 1) { ix /= mag; iz /= mag; mag = 1; }
      if (mag < 0.18) { ix = 0; iz = 0; mag = 0; }
      var fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
      var target = mag * (6.0 + S.comfort.speed / 18);
      player.speed += (target - player.speed) * Math.min(1, dt * 6);
      var mx = (fx * -iz + rx * ix) * player.speed, mz = (fz * -iz + rz * ix) * player.speed;
      var nx = player.x + mx * dt, nz = player.z + mz * dt;
      if (walkable(nx, player.z)) player.x = nx;
      if (walkable(player.x, nz)) player.z = nz;
      var ground = heightAt(player.x, player.z);
      if (jumpQueued && player.y <= ground + 0.05) { player.vy = 5.1; jumpQueued = false; beep(300, 0.08); }
      player.vy -= 16 * dt; player.y += player.vy * dt;
      if (player.y < ground) { player.y = ground; player.vy = 0; }
      if (player.speed > 0.6) { stepClock += dt; if (stepClock > 0.4) { stepClock = 0; beep(150, 0.04); } }
      visitAreas();
      near = findNear();
      $("actBtn").classList.toggle("hot", !!near);
      $("actLbl").textContent = near ? near.label : (tool === "spray" ? "Spray" : "Look");
      var arrow = $("guideArrow");
      if (S.comfort.guide) {
        var egg = eggList().filter(function (e) { return !eggFound(e.id); })[0];
        if (egg) {
          var ang = Math.atan2(egg.x - player.x, egg.z - player.z) - camYaw;
          arrow.classList.add("show");
          arrow.style.transform = "translateX(-50%) rotate(" + (ang * 180 / Math.PI) + "deg)";
        } else arrow.classList.remove("show");
      } else arrow.classList.remove("show");
    }
    if (riding) {
      riding.t = Math.min(1, (performance.now() - riding.born) / 2400);
      var z = riding.z, aX = riding.fromA ? z.ax : z.bx, aZ = riding.fromA ? z.az : z.bz, aH = riding.fromA ? z.ah : z.bh;
      var bX = riding.fromA ? z.bx : z.ax, bZ = riding.fromA ? z.bz : z.az, bH = riding.fromA ? z.bh : z.ah;
      player.x = aX + (bX - aX) * riding.t; player.z = aZ + (bZ - aZ) * riding.t;
      player.y = aH + (bH - aH) * riding.t + Math.sin(riding.t * Math.PI) * 1.2;
      camYaw = Math.atan2(aX - bX, aZ - bZ); camPitch = 0.16;
      if (riding.t >= 1) finishZip();
    }
    animals.forEach(function (a) {
      var u = a.userData; u.phase += dt * (u.happy > 0 ? 7 : 3);
      var tx = u.homeX + Math.sin(u.phase * 0.22) * 1.1, tz = u.homeZ + Math.cos(u.phase * 0.18) * 0.9;
      a.position.x += (tx - a.position.x) * dt * 0.55;
      a.position.z += (tz - a.position.z) * dt * 0.55;
      a.position.y = heightAt(a.position.x, a.position.z) + (u.kind === "rabbit" ? Math.abs(Math.sin(u.phase)) * 0.2 : Math.sin(u.phase) * 0.025);
      a.rotation.y = Math.atan2(tx - u.homeX, tz - u.homeZ);
      if (u.tail) u.tail.rotation.y = Math.sin(u.phase) * 0.38;
      if (u.head) u.head.rotation.y = Math.sin(u.phase * 0.5) * 0.22;
      if (u.jaw) u.jaw.rotation.x = Math.max(0, Math.sin(u.phase * 0.6)) * 0.16;
      u.legs.forEach(function (leg, i) { leg.rotation.x = Math.sin(u.phase + i) * 0.4; });
      if (u.ears) u.ears.forEach(function (ear, i) { ear.rotation.z = Math.sin(u.phase * 1.5 + i) * 0.16; });
      if (u.happy > 0) u.happy -= dt;
      if (dist2(player.x, player.z, a.position.x, a.position.z) < 4.2) a.rotation.y = Math.atan2(player.x - a.position.x, player.z - a.position.z);
    });
    fishies.forEach(function (f) {
      var u = f.userData; u.a += dt * 0.8;
      f.position.set(-28 + Math.cos(u.a) * u.r, 0.12 + Math.sin(u.a * 2) * 0.03, 4 + Math.sin(u.a) * u.r * 0.7);
      f.rotation.y = -u.a + Math.PI / 2;
      if (u.tail) u.tail.rotation.y = Math.sin(u.a * 8) * 0.45;
    });
    eggMeshes.forEach(function (m, i) { m.position.y = heightAt(m.userData.egg.x, m.userData.egg.z) + 0.52 + Math.sin(t * 2.1 + i) * 0.07; m.rotation.y = t * 0.45; });
    themeBits.children.forEach(function (tr) { if (tr.userData.foliage) tr.userData.foliage.rotation.z = Math.sin(t * 0.7 + tr.position.x) * 0.03; });
    clouds.forEach(function (c, i) { c.position.x += dt * (0.32 + i * 0.02); if (c.position.x > 78) c.position.x = -78; });
    if (snow) {
      var sp = snow.geometry.attributes.position;
      for (var si = 0; si < sp.count; si++) { sp.setY(si, sp.getY(si) - dt * 2.4); if (sp.getY(si) < 0) sp.setY(si, 20); }
      sp.needsUpdate = true;
    }
    if (world.userData.falls && world.userData.falls.userData.mist) {
      var mp = world.userData.falls.userData.mist.geometry.attributes.position;
      for (var mi = 0; mi < mp.count; mi++) { mp.setY(mi, mp.getY(mi) + dt * 0.4); if (mp.getY(mi) > 1.6) mp.setY(mi, 0.08); }
      mp.needsUpdate = true;
    }
    sprayPool.forEach(function (d) {
      if (!d.mesh.visible) return;
      d.t += dt; d.vy -= 6 * dt;
      d.mesh.position.x += d.vx * dt; d.mesh.position.y += d.vy * dt; d.mesh.position.z += d.vz * dt;
      if (d.t > 0.65) d.mesh.visible = false;
    });
    if (heldEgg && heldEgg.mesh) {
      heldEgg.t += dt;
      var k = Math.min(1, heldEgg.t / 0.5);
      heldEgg.mesh.position.set(heldEgg.x + (player.x - heldEgg.x) * k, heldEgg.y + Math.sin(k * Math.PI) * 1.0, heldEgg.z + (player.z - heldEgg.z) * k);
      if (k >= 1) { if (heldEgg.mesh.parent) heldEgg.mesh.parent.remove(heldEgg.mesh); heldEgg = null; }
    }
    if (bobber && ripple) { bobber.t += dt; ripple.scale.setScalar(0.5 + bobber.t * 1.4); ripple.material.opacity = Math.max(0, 0.75 - bobber.t * 0.45); if (bobber.t > 1.5) ripple.visible = false; }
    if (toolRoot) toolRoot.rotation.z = Math.sin(t * 1.5) * 0.02;
    updateCamera(t);
    renderer.render(scene, camera);
    drawConfetti(dt);
    requestAnimationFrame(step);
  }

  function resize() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    confC.width = Math.floor(innerWidth * dpr); confC.height = Math.floor(innerHeight * dpr);
    confC.style.width = innerWidth + "px"; confC.style.height = innerHeight + "px";
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function setStick(e) {
    var r = $("stick").getBoundingClientRect();
    var dx = (e.clientX - (r.left + r.width / 2)) / (r.width * 0.42), dy = (e.clientY - (r.top + r.height / 2)) / (r.height * 0.42);
    var m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    stick.dx = dx; stick.dy = dy; $("knob").style.transform = "translate(" + (dx * 36) + "px," + (dy * 36) + "px)";
  }
  $("stickZone").addEventListener("pointerdown", function (e) { stick.on = true; stick.id = e.pointerId; $("stickZone").setPointerCapture(e.pointerId); setStick(e); audio(); });
  $("stickZone").addEventListener("pointermove", function (e) { if (stick.on && e.pointerId === stick.id) setStick(e); });
  function endStick(e) { if (e && stick.id !== null && e.pointerId !== stick.id) return; stick.on = false; stick.id = null; stick.dx = 0; stick.dy = 0; $("knob").style.transform = "translate(0,0)"; }
  $("stickZone").addEventListener("pointerup", endStick); $("stickZone").addEventListener("pointercancel", endStick);
  $("lookZone").addEventListener("pointerdown", function (e) { look.on = true; look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; $("lookZone").setPointerCapture(e.pointerId); });
  $("lookZone").addEventListener("pointermove", function (e) {
    if (!look.on || e.pointerId !== look.id) return;
    var sens = 0.004 + S.comfort.look / 18000;
    camYaw -= (e.clientX - look.x) * sens;
    camPitch = clamp(camPitch + (e.clientY - look.y) * sens * 0.7, -0.5, 0.7);
    look.x = e.clientX; look.y = e.clientY;
  });
  function endLook(e) { if (e && look.id !== null && e.pointerId !== look.id) return; look.on = false; look.id = null; }
  $("lookZone").addEventListener("pointerup", endLook); $("lookZone").addEventListener("pointercancel", endLook);
  window.addEventListener("keydown", function (e) {
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(e.code) >= 0) e.preventDefault();
    if (e.code === "Space") jumpQueued = true;
    if (e.code === "KeyE") act();
  });
  window.addEventListener("keyup", function (e) { keys[e.code] = false; });
  $("actBtn").addEventListener("click", function () { audio(); act(); });
  $("jumpBtn").addEventListener("click", function () { jumpQueued = true; });
  document.querySelectorAll(".toolBtn").forEach(function (b) { b.addEventListener("click", function () { setTool(b.getAttribute("data-tool")); }); });
  $("btnPlay").addEventListener("click", function () { audio(); started = true; $("ovTitle").classList.remove("open"); speak(theme.greet); toast(theme.greet); });
  $("themeBtn").addEventListener("click", function () { fillThemes(); $("ovTheme").classList.add("open"); });
  $("mapBtn").addEventListener("click", function () { fillMap(); $("ovMap").classList.add("open"); });
  $("settingsBtn").addEventListener("click", function () { $("ovSettings").classList.add("open"); });
  $("coveBtn").addEventListener("click", goCove);
  $("btnCoveNow").addEventListener("click", goCove);
  $("repeatBtn").addEventListener("click", function () { speak(lastSay || theme.greet); });
  $("btnEggOk").addEventListener("click", function () { $("ovEgg").classList.remove("open"); if (pendingLevel) { var lv = pendingLevel; pendingLevel = null; levelUp(lv); } });
  $("btnLvlOk").addEventListener("click", function () { $("ovLevel").classList.remove("open"); });
  $("btnFishClose").addEventListener("click", function () { $("ovFish").classList.remove("open"); });
  $("btnHuntClose").addEventListener("click", function () { $("ovHunt").classList.remove("open"); });
  $("btnNewHunt").addEventListener("click", function () { S.eggs = []; S.eggRound += 1; save(); refreshHud(); placeEggs(); $("ovDoneEggs").classList.remove("open"); speak("New eggs are hidden!"); });
  document.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", function () { $(b.getAttribute("data-close")).classList.remove("open"); }); });
  function bindComfort() {
    $("sfxVol").value = S.comfort.sfx; $("musicVol").value = S.comfort.music; $("fxLevel").value = S.comfort.fx;
    $("moveSpd").value = S.comfort.speed; $("lookSens").value = S.comfort.look; $("bobOn").checked = !!S.comfort.bob;
    $("guideOn").checked = !!S.comfort.guide; $("speakOn").checked = !!S.comfort.speak; $("thirdOn").checked = !!S.comfort.third;
    thirdPerson = !!S.comfort.third;
    ["sfxVol", "musicVol", "moveSpd", "lookSens"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        S.comfort.sfx = +$("sfxVol").value; S.comfort.music = +$("musicVol").value; S.comfort.speed = +$("moveSpd").value; S.comfort.look = +$("lookSens").value; save(); syncAudio();
      });
    });
    $("fxLevel").addEventListener("change", function () { S.comfort.fx = $("fxLevel").value; save(); });
    $("bobOn").addEventListener("change", function () { S.comfort.bob = $("bobOn").checked; save(); });
    $("guideOn").addEventListener("change", function () { S.comfort.guide = $("guideOn").checked; save(); });
    $("speakOn").addEventListener("change", function () { S.comfort.speak = $("speakOn").checked; save(); });
    $("thirdOn").addEventListener("change", function () { S.comfort.third = $("thirdOn").checked; thirdPerson = S.comfort.third; save(); });
  }
  function fillThemes() {
    var g = $("themeGrid"); g.innerHTML = "";
    THEME_ORDER.forEach(function (id) {
      var b = document.createElement("button"); b.type = "button"; b.className = "themePick" + ((id === "auto" ? S.themePref === "auto" : S.themePref === id) ? " sel" : "");
      b.textContent = id === "auto" ? "Auto (today)" : THEMES[id].name;
      b.addEventListener("click", function () { applyTheme(id); fillThemes(); });
      g.appendChild(b);
    });
  }
  function fillMap() {
    var g = $("mapChoices"); g.innerHTML = "";
    AREAS.forEach(function (a) {
      var b = document.createElement("button"); b.type = "button"; b.className = "choice"; b.innerHTML = "<small>" + a.name + "</small>";
      b.addEventListener("click", function () { player.x = a.x; player.z = a.z; player.y = heightAt(a.x, a.z); $("ovMap").classList.remove("open"); speak("Let's go to " + a.name + "!"); });
      g.appendChild(b);
    });
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true });
    webglOk = !!renderer.getContext();
  } catch (e) { webglOk = false; }
  if (!webglOk) return;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, 0.08, 280);
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x8fb57a, 0.8));
  var sun = new THREE.DirectionalLight(0xfff1cc, 1.12); sun.position.set(26, 40, 18); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 2; sun.shadow.camera.far = 100;
  sun.shadow.camera.left = -48; sun.shadow.camera.right = 48; sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48;
  sun.shadow.bias = -0.0007; scene.add(sun);
  scene.add(world); scene.add(themeBits);
  makeTextures(); makeSky(); buildWorld(); makeTools();
  applyTheme(S.themePref, false); refreshHud(); bindComfort();
  player.y = heightAt(player.x, player.z);
  resize(); window.addEventListener("resize", resize);
  if (/[?&]autostart=1/.test(location.search)) { started = true; $("ovTitle").classList.remove("open"); }
  requestAnimationFrame(step);

  window.EZExplore = {
    state: function () {
      return { started: started, theme: theme.id, themePref: S.themePref, auto: autoThemeId(), xp: S.xp, level: levelInfo(S.xp).cur, eggs: S.eggs.slice(), player: { x: player.x, y: player.y, z: player.z }, camera: { x: camera.position.x, y: camera.position.y, z: camera.position.z, yaw: camYaw, pitch: camPitch, firstPerson: !thirdPerson }, firstPerson: !thirdPerson, webgl: webglOk, frames: frames, is3D: true, eggMeshes: eggMeshes.length, animals: animals.length, fish: fishies.length, tool: tool, bloomed: !!S.bloomed, riding: !!riding, comfort: S.comfort, shadows: renderer.shadowMap.enabled };
    },
    start: function () { started = true; $("ovTitle").classList.remove("open"); },
    setTheme: function (id) { applyTheme(id); },
    autoTheme: autoThemeId,
    teleport: function (x, z, lookX, lookZ) { player.x = x; player.z = z; player.y = heightAt(x, z); player.vy = 0; if (lookX != null) camYaw = Math.atan2(player.x - lookX, player.z - lookZ); },
    setPitch: function (p) { camPitch = p; },
    findEgg: function () { var e = eggList().filter(function (x) { return !eggFound(x.id); })[0]; if (e) { player.x = e.x; player.z = e.z; player.y = heightAt(e.x, e.z); collectEgg(e); } return e; },
    openFish: openFish, openHunt: openHunt, spray: sprayWater, setTool: setTool, goCove: goCove,
    rideZip: function () { player.x = ZIPS[0].ax; player.z = ZIPS[0].az; player.y = heightAt(player.x, player.z); startZip(ZIPS[0], true); },
    addXp: addXp, jump: function () { jumpQueued = true; },
    reset: function () { S = fresh(); save(); refreshHud(); placeEggs(); }
  };
})();
