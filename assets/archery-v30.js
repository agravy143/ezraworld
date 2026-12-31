(() => {
  "use strict";
  const $ = (id) => document.getElementById(id), K = "ezraNature.v1", A = "ezraArchery.v1";
  const read = (key, def = {}) => { try { return JSON.parse(localStorage.getItem(key)) || def; } catch { return def; } };
  const write = (key, v) => localStorage.setItem(key, JSON.stringify(v));
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const phonics = { A: "a says a like apple", B: "b says buh like ball", C: "c says kuh like cat", D: "d says duh like dog", E: "e says eh like egg", F: "f says fff like fish", G: "g says guh like goat", H: "h says huh like hat", I: "i says ih like igloo", K: "k says kuh like kite", J: "j says juh like jam", L: "l says lll like lion", M: "m says mmm like moon", N: "n says nnn like nest", O: "o says oh like octopus", P: "p says puh like pig", Q: "q says kwuh like queen", R: "r says rrr like rabbit", S: "s says sss like sun", T: "t says tuh like turtle", U: "u says uh like umbrella", V: "v says vvv like van", W: "w says wuh like web", X: "x says ks at the end of fox", Y: "y says yuh like yo yo", Z: "z says zzz like zebra" };
  const nodes = [...document.querySelectorAll(".target")], canvas = $("flight"), ctx = canvas.getContext("2d");
  const rangeEl = $("range");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = [["bow", "Practice bow", 55], ["arrows", "Practice arrows", 20], ["quiver", "Field quiver", 35], ["camo", "Woodland camo jacket", 65]];

  /* Coin rule: 2 coins only when a question is answered correctly and it is not
     waiting on the missed list. A miss adds the question to that list, explains
     the answer, and brings a different question next. The missed question comes
     back later. A correct re-ask clears it and awards no coins. After it is
     cleared, a later first-try correct answer can earn coins again. */
  let mode = "abc", selected = -1, drawn = false, flying = false, solved = false, missedLock = false, frame = 0;
  let targets = [], correct = "", prompt = "", spoken = "", questionId = "", count = 0;
  let range3d = null, holdTimer = 0, holding = false, drawStarted = 0, missTimer = 0, askedSinceMiss = 0;
  let round = loadRound();
  let tryOnId = null;
  let previewModels = null;

  function loadRound() {
    const raw = read(A, { abc: 0, num: 0, add: 0 });
    raw.abc = Number(raw.abc) || 0;
    raw.num = Number(raw.num) || 0;
    raw.add = Number(raw.add) || 0;
    raw.missed = raw.missed && typeof raw.missed === "object" ? raw.missed : {};
    raw.recent = raw.recent && typeof raw.recent === "object" ? raw.recent : {};
    for (const m of ["abc", "num", "add"]) {
      if (!Array.isArray(raw.missed[m])) raw.missed[m] = [];
      if (!Array.isArray(raw.recent[m])) raw.recent[m] = [];
    }
    return raw;
  }
  function saveRound() { write(A, round); }
  function nature() {
    const s = read(K);
    s.owned = Array.isArray(s.owned) ? s.owned : [];
    s.equipped = s.equipped && typeof s.equipped === "object" ? s.equipped : {};
    return s;
  }
  function updateCoins() { $("coins").textContent = (+read(K).coins || 0) + " coins"; }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function uniqueWrong(pool, answer, n) {
    const choices = shuffle(pool.filter((v) => String(v) !== String(answer)));
    return choices.slice(0, n).map(String);
  }

  function makeQuestion(forceId) {
    if (mode === "abc") {
      const letter = forceId && letters.includes(forceId) ? forceId : pick(letters);
      const wrong = uniqueWrong(letters, letter, 2);
      return {
        id: letter,
        correct: letter,
        choices: shuffle([letter, ...wrong]),
        prompt: "Hit the " + letter,
        spoken: "find the letter " + letter.toLowerCase()
      };
    }
    if (mode === "num") {
      const nums = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
      const n = forceId && nums.includes(String(forceId)) ? String(forceId) : pick(nums);
      const wrong = uniqueWrong(nums, n, 2);
      return {
        id: n,
        correct: n,
        choices: shuffle([n, ...wrong]),
        prompt: "Hit " + n,
        spoken: "find the number " + n
      };
    }
    const adds = [];
    for (let x = 1; x <= 4; x++) for (let y = 1; y <= 3; y++) adds.push(x + "+" + y);
    const id = forceId && adds.includes(forceId) ? forceId : pick(adds);
    const [x, y] = id.split("+").map(Number);
    const sum = x + y;
    const pool = [];
    for (let k = 0; k <= 10; k++) pool.push(String(k));
    const wrong = uniqueWrong(pool, String(sum), 2);
    const words = ["zero", "one", "two", "three", "four", "five", "six", "seven"];
    return {
      id,
      correct: String(sum),
      choices: shuffle([String(sum), ...wrong]),
      prompt: x + " + " + y + " = ?",
      spoken: "add " + words[x] + " and " + words[y]
    };
  }

  function nextQuestionSpec() {
    const missed = round.missed[mode];
    const recent = round.recent[mode];
    const due = missed.find((id) => !recent.slice(-2).includes(id) && askedSinceMiss >= 2);
    let spec = makeQuestion(due || "");
    let guard = 0;
    while (!due && (recent.slice(-1)[0] === spec.id || missed.includes(spec.id)) && guard++ < 24) spec = makeQuestion("");
    if (!due && missed.includes(spec.id)) {
      let tries = 0;
      while (missed.includes(spec.id) && tries++ < 24) spec = makeQuestion("");
    }
    return spec;
  }

  function visualEquipped() {
    const eq = Object.assign({}, nature().equipped || {});
    if (tryOnId) eq[tryOnId] = true;
    return eq;
  }

  function applyGearVisuals() {
    const eq = visualEquipped();
    rangeEl.classList.toggle("gear-bow", !!eq.bow);
    rangeEl.classList.toggle("gear-arrows", !!eq.arrows);
    rangeEl.classList.toggle("gear-quiver", !!eq.quiver);
    rangeEl.classList.toggle("gear-camo", !!eq.camo);
    range3d?.setGear?.(eq);
  }

  function showTryBar() {
    const bar = $("tryBar");
    if (!tryOnId) { bar.hidden = true; return; }
    const owned = nature().owned.includes(tryOnId);
    const name = items.find((r) => r[0] === tryOnId)?.[1] || tryOnId;
    $("tryText").textContent = owned
      ? "Trying on " + name + ". This is only a preview."
      : "Trying on " + name + ". Buy it before you can put it on.";
    $("tryPutOn").hidden = !owned;
    $("tryPutOn").textContent = "Put on";
    bar.hidden = false;
  }

  function clearTryOn() {
    tryOnId = null;
    showTryBar();
    applyGearVisuals();
  }

  function setRound() {
    if (frame) cancelAnimationFrame(frame);
    if (missTimer) { clearTimeout(missTimer); missTimer = 0; }
    flying = drawn = solved = missedLock = false; selected = -1; holding = false;
    const spec = nextQuestionSpec();
    questionId = spec.id; correct = spec.correct; targets = spec.choices; prompt = spec.prompt; spoken = spec.spoken;
    round.recent[mode] = round.recent[mode].concat(questionId).slice(-8);
    saveRound();
    $("prompt").textContent = prompt;
    nodes.forEach((b, j) => {
      if (!range3d) { b.dataset.kind = ["paper", "deer", "turkey"][j]; b.style.left = [1, 35, 68][j] + "%"; }
      b.innerHTML = "<span>" + targets[j] + "</span>";
      b.setAttribute("aria-label", "Practice target " + targets[j]);
      b.setAttribute("aria-pressed", "false");
      b.disabled = false;
    });
    rangeEl.classList.remove("drawn"); $("draw").disabled = false; $("shoot").disabled = true; $("next").disabled = false;
    $("feedback").textContent = "Choose a target, then draw and release.";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    range3d?.clearArrows();
    range3d?.setLabels(targets);
    range3d?.select(-1);
    range3d?.setDraw(0);
    applyGearVisuals();
  }

  function hear() {
    window.EzraRecorded?.say(spoken, { force: true, onMissing: () => {
      if (mode === "num") window.EzraRecorded.say(["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][+correct], { force: true });
      else if (mode === "abc") window.EzraRecorded.say(correct.toLowerCase(), { force: true });
    } });
  }
  function explainMiss() {
    const look = "look for " + (mode === "abc" ? correct.toLowerCase() : correct);
    window.EzraRecorded?.say(look, { force: true, onMissing: () => {
      window.EzraRecorded?.say("we will try a different question later", { force: true });
    } });
  }

  nodes.forEach((b, i) => b.onclick = () => {
    if (flying || solved || missedLock) return;
    selected = i;
    nodes.forEach((n, j) => n.setAttribute("aria-pressed", String(j === i)));
    $("shoot").disabled = !drawn;
    $("feedback").textContent = "Target " + targets[i] + " selected.";
    range3d?.select(i);
  });

  function beginDraw() {
    if (flying || solved || missedLock) return;
    holding = true; drawStarted = performance.now();
    rangeEl.classList.add("drawn");
    $("feedback").textContent = "Drawing the bow. Release when ready.";
    range3d?.startAmbience();
    const step = () => {
      if (!holding) return;
      const amt = Math.min(1, (performance.now() - drawStarted) / (reduce ? 80 : 720));
      range3d?.setDraw(amt);
      if (amt >= 1) { drawn = true; $("draw").disabled = false; $("shoot").disabled = selected < 0; }
      holdTimer = requestAnimationFrame(step);
    };
    holdTimer = requestAnimationFrame(step);
  }
  function endDraw(shouldShoot) {
    if (!holding) return;
    holding = false;
    if (holdTimer) cancelAnimationFrame(holdTimer);
    const amt = range3d ? range3d.draw : 1;
    if (amt > 0.82) {
      drawn = true;
      range3d?.setDraw(1);
      $("shoot").disabled = selected < 0;
      $("feedback").textContent = "Bow drawn. Release when ready.";
      if (shouldShoot && selected >= 0) shoot();
      else if (selected < 0) $("feedback").textContent = "Choose a target, then draw and release.";
    } else {
      drawn = false;
      rangeEl.classList.remove("drawn");
      range3d?.setDraw(0);
      $("shoot").disabled = true;
    }
  }

  $("draw").addEventListener("pointerdown", (e) => { e.preventDefault(); try { $("draw").setPointerCapture?.(e.pointerId); } catch (_) {} beginDraw(); });
  $("draw").addEventListener("pointerup", (e) => { e.preventDefault(); endDraw(true); });
  $("draw").addEventListener("pointercancel", () => endDraw(false));
  $("draw").addEventListener("click", (e) => { e.preventDefault(); });
  $("draw").onclick = null;

  function finish() {
    flying = false; drawn = false; count++; $("count").textContent = "Arrows on targets: " + count;
    $("arrowCount").replaceChildren(...Array.from({ length: Math.min(count, 12) }, () => { let i = document.createElement("span"); i.className = "count-arrow"; i.setAttribute("aria-hidden", "true"); return i; }));
    rangeEl.classList.remove("drawn"); $("draw").disabled = false; $("shoot").disabled = true;
    range3d?.setDraw(0);
    range3d?.hushAmbience(true);
    const waitingMiss = round.missed[mode].includes(questionId);
    if (targets[selected] === correct) {
      solved = true;
      $("draw").disabled = true;
      nodes.forEach((b) => { b.disabled = true; });
      if (waitingMiss) {
        round.missed[mode] = round.missed[mode].filter((id) => id !== questionId);
        saveRound();
        $("feedback").textContent = "Yes, that is " + correct + ". You already missed this one, so no coins this time. Choose Next question whenever you're ready.";
        window.EzraRecorded?.say("that is correct", { force: true });
      } else {
        let s = nature(); s.coins = (+s.coins || 0) + 2; write(K, s);
        round[mode] = (Number(round[mode]) || 0) + 1; saveRound(); updateCoins();
        $("feedback").textContent = "Correct! " + correct + " · 2 coins earned. Choose Next question whenever you're ready.";
        window.EzraRecorded?.say(mode === "abc" && phonics[correct] ? phonics[correct] : "That is correct.", { force: true });
      }
    } else {
      missedLock = true;
      $("draw").disabled = true;
      $("shoot").disabled = true;
      nodes.forEach((b) => { b.disabled = true; });
      if (!round.missed[mode].includes(questionId)) round.missed[mode].push(questionId);
      askedSinceMiss = 0;
      saveRound();
      $("feedback").textContent = "That target says " + targets[selected] + ". The answer is " + correct + ". We will try a different question now, and this one will come back later. No coins for a miss.";
      explainMiss();
      missTimer = setTimeout(() => { if (missedLock && !flying) { askedSinceMiss++; setRound(); hear(); } }, reduce ? 1600 : 3200);
    }
    setTimeout(() => range3d?.hushAmbience(false), 2400);
  }

  function shoot() {
    if (!drawn || selected < 0 || flying || solved || missedLock) return;
    flying = true; $("shoot").disabled = true;
    if (range3d) {
      range3d.shoot(selected).then(() => finish());
      return;
    }
    const box = rangeEl.getBoundingClientRect(), t = nodes[selected].getBoundingClientRect();
    canvas.width = box.width * devicePixelRatio; canvas.height = box.height * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    let start = { x: box.width * .52, y: box.height * .85 }, end = { x: t.x - box.x + t.width * .5, y: t.y - box.y + t.height * .5 };
    const begin = performance.now();
    function tick(now) {
      let p = reduce ? 1 : Math.min(1, (now - begin) / 660), x = start.x + (end.x - start.x) * p, y = start.y + (end.y - start.y) * p - Math.sin(Math.PI * p) * box.height * .13;
      ctx.clearRect(0, 0, box.width, box.height);
      const a = Math.atan2(end.y - start.y - Math.PI * Math.cos(Math.PI * p) * box.height * .13, end.x - start.x);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = "#805535"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.fillStyle = "#c3d2c0"; ctx.fillRect(-31, -4, 10, 8); ctx.restore();
      if (p < 1) frame = requestAnimationFrame(tick); else finish();
    }
    frame = requestAnimationFrame(tick);
  }

  $("shoot").onclick = shoot;
  $("next").onclick = () => {
    if (flying) return;
    if (missTimer) { clearTimeout(missTimer); missTimer = 0; }
    askedSinceMiss++;
    setRound(); hear();
  };
  $("hear").onclick = hear;
  document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
    if (flying) return;
    mode = b.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach(a => a.setAttribute("aria-pressed", String(a === b)));
    $("store").hidden = true; $("practice").hidden = false; askedSinceMiss = 3; setRound(); hear();
  });

  function previewItem(id, owned) {
    const host = $("tryPreview");
    host.hidden = false;
    host.replaceChildren();
    const label = document.createElement("p");
    label.textContent = (owned ? "Try-on preview" : "Try-on preview · not purchased yet") + " · " + (items.find((r) => r[0] === id)?.[1] || id);
    const canvasPrev = document.createElement("canvas");
    canvasPrev.width = 640; canvasPrev.height = 420;
    canvasPrev.setAttribute("aria-label", "Try-on preview of " + id);
    host.append(label, canvasPrev);
    drawPreview(canvasPrev, id).then((drawn) => {
      if (drawn || !canvasPrev.isConnected) return;
      const img = document.createElement("img");
      img.src = "assets/archery-v30/overlay-" + id + ".png";
      img.alt = id;
      canvasPrev.replaceWith(img);
    });
  }

  function camoTexture(T) {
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
  }

  async function loadPreviewModels() {
    if (previewModels) return previewModels;
    if (!window.EzraGLTFLoader) return null;
    const loader = new window.EzraGLTFLoader();
    const [bow, glove, arrow] = await Promise.all([
      loader.loadAsync("assets/archery-v30/models/recurve_bow.glb"),
      loader.loadAsync("assets/archery-v30/models/glove_arm.glb"),
      loader.loadAsync("assets/archery-v30/models/arrow.glb")
    ]);
    previewModels = { bow: bow.scene, glove: glove.scene, arrow: arrow.scene };
    return previewModels;
  }

  async function drawPreview(canvasPrev, id) {
    const T = window.THREE;
    if (!T) return false;
    let renderer;
    try {
      const probe = document.createElement("canvas");
      if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return false;
      const models = await loadPreviewModels();
      if (!models) return false;
      renderer = new T.WebGLRenderer({ canvas: canvasPrev, alpha: false, antialias: true, preserveDrawingBuffer: true });
      renderer.setSize(640, 420, false);
      renderer.setClearColor(0x6f8458, 1);
      renderer.outputColorSpace = T.SRGBColorSpace;
      const scene = new T.Scene();
      const cam = new T.PerspectiveCamera(42, 640 / 420, 0.05, 20);
      cam.position.set(0.08, 0.12, 1.85);
      cam.lookAt(0.1, -0.02, 0);
      scene.add(new T.HemisphereLight(0xfff1d0, 0x3d4a32, 1.2));
      const sun = new T.DirectionalLight(0xffe2b0, 1.55);
      sun.position.set(1.2, 1.8, 1.8);
      scene.add(sun);

      const eq = visualEquipped();
      eq[id] = true;
      const camo = camoTexture(T);
      const paint = (root, camoOn) => {
        root.traverse((n) => {
          if (!n.isMesh || !n.material) return;
          const mats = Array.isArray(n.material) ? n.material : [n.material];
          mats.forEach((m) => {
            if (camoOn) { m.map = camo; if (m.color) m.color.setHex(0xffffff); }
            else if (m.color) m.color.setHex(0xc4a07a);
            m.needsUpdate = true;
          });
        });
      };

      const cloneMats = (root) => {
        root.traverse((n) => {
          if (!n.isMesh || !n.material) return;
          n.material = Array.isArray(n.material) ? n.material.map((m) => m.clone()) : n.material.clone();
        });
      };
      const bow = models.bow.clone(true);
      cloneMats(bow);
      bow.position.set(0.16, -0.02, 0);
      bow.rotation.set(0.04, 1.22, 0.02);
      bow.scale.setScalar(0.78);
      bow.traverse((n) => {
        if (!n.isMesh || !n.material) return;
        if (!n.material.color) return;
        n.material = n.material.clone();
        n.material.color.setHex(eq.bow ? (/string/i.test(n.name) ? 0xd9d0bc : 0x6b3f24) : (/string/i.test(n.name) ? 0xd9d0bc : 0xc8a57a));
      });
      scene.add(bow);

      const left = models.glove.clone(true);
      cloneMats(left);
      left.position.set(0.14, -0.06, 0.06);
      left.rotation.set(0.15, 0.7, 0.05);
      left.scale.setScalar(1.15);
      paint(left, !!eq.camo);
      scene.add(left);

      const right = models.glove.clone(true);
      cloneMats(right);
      right.position.set(0.34, -0.08, 0.28);
      right.rotation.set(0.1, -0.5, -0.15);
      right.scale.set(-1.05, 1.05, 1.05);
      paint(right, !!eq.camo);
      scene.add(right);

      const arrow = models.arrow.clone(true);
      cloneMats(arrow);
      arrow.position.set(0.08, -0.02, 0.2);
      arrow.rotation.set(Math.PI / 2, 0, 0);
      arrow.scale.setScalar(0.72);
      arrow.traverse((n) => {
        if (!n.isMesh || !n.material) return;
        const name = (n.material && n.material.name) || n.name || "";
        if (/feather/i.test(name) || /feather/i.test(n.name || "")) {
          n.material = n.material.clone();
          if (n.material.color) n.material.color.setHex(eq.arrows ? 0xc45b78 : 0x8a6a42);
        }
      });
      scene.add(arrow);

      if (eq.camo) {
        const sleeve = new T.Mesh(new T.CapsuleGeometry(0.045, 0.16, 4, 12), new T.MeshStandardMaterial({ map: camo, roughness: 0.86 }));
        sleeve.position.set(0.12, -0.22, 0.02);
        sleeve.rotation.set(0.55, 0.1, 0.15);
        scene.add(sleeve);
      }
      if (eq.arrows) {
        const wood = new T.MeshStandardMaterial({ color: 0xa67c4d, roughness: 0.55 });
        const pink = new T.MeshStandardMaterial({ color: 0xc45b78, roughness: 0.7 });
        for (let i = 0; i < 3; i++) {
          const shaft = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.46, 8), wood);
          shaft.position.set(-0.38 + i * 0.04, -0.02, 0.12);
          scene.add(shaft);
          const feather = new T.Mesh(new T.BoxGeometry(0.03, 0.08, 0.01), pink);
          feather.position.set(-0.38 + i * 0.04, -0.24, 0.12);
          scene.add(feather);
        }
      }
      if (eq.quiver) {
        const cloth = new T.MeshStandardMaterial({ color: 0x65724b, roughness: 0.84 });
        const quiver = new T.Mesh(new T.CylinderGeometry(0.08, 0.06, 0.38, 16), cloth);
        quiver.position.set(0.52, -0.08, 0.08);
        quiver.rotation.z = -0.18;
        scene.add(quiver);
        const wood = new T.MeshStandardMaterial({ color: 0xa67c4d, roughness: 0.55 });
        const fletch = new T.MeshStandardMaterial({ color: eq.arrows ? 0xc45b78 : 0xc4b48a, roughness: 0.7 });
        for (let i = 0; i < 3; i++) {
          const shaft = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.32, 8), wood);
          shaft.position.set(0.49 + i * 0.025, 0.16, 0.08);
          scene.add(shaft);
          const feather = new T.Mesh(new T.BoxGeometry(0.022, 0.05, 0.008), fletch);
          feather.position.set(0.49 + i * 0.025, 0.3, 0.08);
          scene.add(feather);
        }
      }
      if (eq.bow) {
        const wrap = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.1, 12), new T.MeshStandardMaterial({ color: 0x2c3330, roughness: 0.7 }));
        wrap.position.set(0.18, -0.02, 0.05);
        wrap.rotation.z = 0.2;
        scene.add(wrap);
      }
      renderer.render(scene, cam);
      renderer.dispose();
      return true;
    } catch (_) {
      try { renderer?.dispose(); } catch (__) {}
      return false;
    }
  }

  function store() {
    let s = nature();
    $("shop").replaceChildren();
    $("tryPreview").hidden = true;
    for (const [id, name, price] of items) {
      let card = document.createElement("article"), img = document.createElement("img"), title = document.createElement("b"), status = document.createElement("small"), b = document.createElement("button"), tryOn = document.createElement("button");
      img.src = "assets/gear-" + id + "-v23.webp"; img.alt = name; title.textContent = name;
      const owned = s.owned.includes(id);
      status.textContent = owned ? (s.equipped[id] ? "Owned · on" : "Owned") : price + " coins";
      b.textContent = owned ? (s.equipped[id] ? "Take off" : "Put on") : "Buy";
      b.disabled = !owned && (+s.coins || 0) < price;
      b.onclick = () => {
        let fresh = nature();
        if (!fresh.owned.includes(id)) {
          if ((+fresh.coins || 0) < price) return;
          fresh.coins -= price; fresh.owned.push(id); fresh.equipped[id] = true;
        } else {
          fresh.equipped[id] = !fresh.equipped[id];
        }
        write(K, fresh); store(); updateCoins(); applyGearVisuals();
        previewItem(id, true);
      };
      tryOn.textContent = "Preview";
      tryOn.onclick = () => {
        previewItem(id, owned);
        tryOnId = id;
        const see = document.createElement("button");
        see.type = "button";
        see.id = "seeOnRange";
        see.textContent = "See it on the range";
        see.onclick = () => {
          $("store").hidden = true;
          $("practice").hidden = false;
          showTryBar();
          requestAnimationFrame(() => {
            range3d?.resize();
            applyGearVisuals();
            setTimeout(() => range3d?.resize(), 80);
          });
        };
        $("tryPreview").append(see);
        if (owned) {
          const put = document.createElement("button");
          put.type = "button";
          put.textContent = s.equipped[id] ? "Take off" : "Put on";
          put.onclick = () => {
            const fresh = nature();
            if (!fresh.owned.includes(id)) return;
            fresh.equipped[id] = !fresh.equipped[id];
            write(K, fresh);
            tryOnId = null;
            store();
            updateCoins();
            applyGearVisuals();
            previewItem(id, true);
          };
          $("tryPreview").append(put);
        }
      };
      card.append(img, title, status, b, tryOn); $("shop").append(card);
    }
  }

  $("storeToggle").onclick = () => {
    if (flying) return;
    clearTryOn();
    $("practice").hidden = true; $("store").hidden = false; store();
  };
  $("backRange").onclick = () => {
    clearTryOn();
    $("store").hidden = true; $("practice").hidden = false;
    requestAnimationFrame(() => {
      range3d?.resize();
      applyGearVisuals();
      setTimeout(() => range3d?.resize(), 80);
    });
  };
  $("tryPutOn").onclick = () => {
    if (!tryOnId || !nature().owned.includes(tryOnId)) return;
    const fresh = nature();
    fresh.equipped[tryOnId] = true;
    write(K, fresh);
    tryOnId = null;
    showTryBar();
    applyGearVisuals();
    updateCoins();
  };
  $("tryCancel").onclick = () => {
    const id = tryOnId;
    clearTryOn();
    $("practice").hidden = true;
    $("store").hidden = false;
    store();
    if (id) previewItem(id, nature().owned.includes(id));
  };
  window.addEventListener("storage", updateCoins); updateCoins(); applyGearVisuals();

  function enable2D() {
    try { range3d?.dispose?.(); } catch (_) {}
    range3d = null;
    rangeEl.classList.remove("range3d", "range3d-ready", "drawn");
    rangeEl.classList.add("fallback2d");
    const canvas3d = document.getElementById("range3d");
    if (canvas3d) canvas3d.remove();
    $("flight").style.display = "block";
    const bow = rangeEl.querySelector(".bowview");
    if (bow) bow.style.display = "none";
    nodes.forEach((b, j) => {
      b.style.left = [1, 35, 68][j] + "%";
      b.style.top = "";
      b.style.width = "";
      b.style.height = "";
    });
    applyGearVisuals();
  }
  function boot3D() {
    if (!window.EzraArcheryRange?.webglOK()) { enable2D(); setRound(); hear(); return; }
    range3d = window.EzraArcheryRange.start(rangeEl, {
      targetNodes: nodes,
      equipped: nature().equipped,
      onReady: () => { rangeEl.classList.add("range3d-ready"); range3d.setLabels(targets); range3d.select(selected); range3d.setGear?.(nature().equipped); },
      onError: () => { enable2D(); setRound(); }
    });
    if (!range3d) { enable2D(); }
    else {
      rangeEl.classList.add("range3d");
      $("flight").style.display = "none";
      const bow = rangeEl.querySelector(".bowview");
      if (bow) bow.style.display = "none";
      showTryBar();
      setTimeout(() => {
        if (range3d && !range3d.stats?.ready) { enable2D(); setRound(); }
      }, 12000);
    }
    askedSinceMiss = 3;
    setRound(); hear();
  }
  boot3D();
  window.EzraArchery = {
    get correct() { return correct; },
    get targets() { return targets; },
    get solved() { return solved; },
    get missedLock() { return missedLock; },
    get questionId() { return questionId; },
    get mode() { return mode; },
    get selected() { return selected; },
    get drawn() { return drawn; },
    get flying() { return flying; },
    get fps() { return range3d?.stats?.fps || 0; },
    get range() { return range3d; },
    get missed() { return round.missed[mode].slice(); },
    get coins() { return +read(K).coins || 0; }
  };
})();
