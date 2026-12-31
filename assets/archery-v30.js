(() => {
  "use strict";
  const $ = (id) => document.getElementById(id), K = "ezraNature.v1", A = "ezraArchery.v1";
  const read = (key, def = {}) => { try { return JSON.parse(localStorage.getItem(key)) || def; } catch { return def; } };
  const write = (key, v) => localStorage.setItem(key, JSON.stringify(v));
  let mode = "abc", selected = -1, drawn = false, flying = false, solved = false, frame = 0, targets = [], correct = "", prompt = "", spoken = "", count = 0, round = read(A, { abc: 0, num: 0, add: 0 }), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), phonics = { A: "a says a like apple", B: "b says buh like ball", C: "c says kuh like cat", D: "d says duh like dog", E: "e says eh like egg", F: "f says fff like fish", G: "g says guh like goat", H: "h says huh like hat", I: "i says ih like igloo", K: "k says kuh like kite", J: "j says juh like jam", L: "l says lll like lion", M: "m says mmm like moon", N: "n says nnn like nest", O: "o says oh like octopus", P: "p says puh like pig", Q: "q says kwuh like queen", R: "r says rrr like rabbit", S: "s says sss like sun", T: "t says tuh like turtle", U: "u says uh like umbrella", V: "v says vvv like van", W: "w says wuh like web", X: "x says ks at the end of fox", Y: "y says yuh like yo yo", Z: "z says zzz like zebra" };
  const nodes = [...document.querySelectorAll(".target")], canvas = $("flight"), ctx = canvas.getContext("2d");
  const rangeEl = $("range");
  let range3d = null, holdTimer = 0, holding = false, drawStarted = 0;

  function updateCoins() { $("coins").textContent = (+read(K).coins || 0) + " coins"; }
  function setRound() {
    if (frame) cancelAnimationFrame(frame);
    flying = drawn = solved = false; selected = -1; holding = false;
    let i = Number(round[mode]) || 0;
    if (mode === "abc") { let n = (i + 1) % 26; correct = letters[n]; targets = [letters[(n + 25) % 26], correct, letters[(n + 1) % 26]]; prompt = "Hit the " + correct; spoken = "find the letter " + correct.toLowerCase(); }
    else if (mode === "num") { let n = (i + 2) % 9 + 1; correct = String(n); targets = [String(n === 1 ? 0 : n - 1), correct, String(n + 1)]; prompt = "Hit " + correct; spoken = "find the number " + correct; }
    else { let x = i % 4 + 1, y = (i + 1) % 3 + 1, n = x + y; correct = String(n); targets = [String(n - 1), correct, String(n + 1)]; prompt = x + " + " + y + " = ?"; spoken = "add " + ["zero", "one", "two", "three", "four", "five", "six", "seven"][x] + " and " + ["zero", "one", "two", "three", "four", "five", "six", "seven"][y]; }
    const shift = i % 3; targets = targets.slice(shift).concat(targets.slice(0, shift)); $("prompt").textContent = prompt;
    nodes.forEach((b, j) => {
      if (!range3d) { b.dataset.kind = ["paper", "deer", "turkey"][(j + i) % 3]; b.style.left = [1, 35, 68][j] + "%"; }
      b.innerHTML = "<span>" + targets[j] + "</span>";
      b.setAttribute("aria-label", "Practice target " + targets[j]);
      b.setAttribute("aria-pressed", "false");
      b.disabled = false;
    });
    rangeEl.classList.remove("drawn"); $("draw").disabled = false; $("shoot").disabled = true; $("feedback").textContent = "Choose a target, then draw and release.";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    range3d?.clearArrows();
    range3d?.setLabels(targets);
    range3d?.select(-1);
    range3d?.setDraw(0);
  }
  function hear() { window.EzraRecorded?.say(spoken, { force: true, onMissing: () => { if (mode === "num") window.EzraRecorded.say(["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][+correct], { force: true }); else if (mode === "abc") window.EzraRecorded.say(correct.toLowerCase(), { force: true }); } }); }
  nodes.forEach((b, i) => b.onclick = () => { if (flying || solved) return; selected = i; nodes.forEach((n, j) => n.setAttribute("aria-pressed", String(j === i))); $("shoot").disabled = !drawn; $("feedback").textContent = "Target " + targets[i] + " selected."; range3d?.select(i); });

  function beginDraw() {
    if (flying || solved) return;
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

  $("draw").addEventListener("pointerdown", (e) => { e.preventDefault(); $("draw").setPointerCapture?.(e.pointerId); beginDraw(); });
  $("draw").addEventListener("pointerup", (e) => { e.preventDefault(); endDraw(true); });
  $("draw").addEventListener("pointercancel", () => endDraw(false));
  $("draw").addEventListener("click", (e) => { e.preventDefault(); });
  $("draw").onclick = null;

  function finish() {
    flying = false; drawn = false; count++; $("count").textContent = "Arrows on targets: " + count; $("arrowCount").replaceChildren(...Array.from({ length: Math.min(count, 12) }, () => { let i = document.createElement("span"); i.className = "count-arrow"; i.setAttribute("aria-hidden", "true"); return i; })); rangeEl.classList.remove("drawn"); $("draw").disabled = false; $("shoot").disabled = true;
    range3d?.setDraw(0);
    range3d?.hushAmbience(true);
    if (targets[selected] === correct) { solved = true; let s = read(K); s.coins = (+s.coins || 0) + 2; write(K, s); round[mode] = (Number(round[mode]) || 0) + 1; write(A, round); updateCoins(); $("feedback").textContent = "Correct! " + correct + " · 2 coins earned. Choose Next question whenever you're ready."; $("draw").disabled = true; window.EzraRecorded?.say(mode === "abc" && phonics[correct] ? phonics[correct] : "That is correct.", { force: true }); }
    else { $("feedback").textContent = "That target says " + targets[selected] + ". Look for " + correct + ". Try again when ready."; window.EzraRecorded?.say("Look for " + correct + ". Try again when ready.", { force: true }); }
    setTimeout(() => range3d?.hushAmbience(false), 2400);
  }
  function shoot() {
    if (!drawn || selected < 0 || flying || solved) return;
    flying = true; $("shoot").disabled = true;
    if (range3d) {
      range3d.shoot(selected).then(() => finish());
      return;
    }
    const box = rangeEl.getBoundingClientRect(), t = nodes[selected].getBoundingClientRect(); canvas.width = box.width * devicePixelRatio; canvas.height = box.height * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); let start = { x: box.width * .52, y: box.height * .85 }, end = { x: t.x - box.x + t.width * .5, y: t.y - box.y + t.height * .5 }; const begin = performance.now(); function tick(now) { let p = reduce ? 1 : Math.min(1, (now - begin) / 660), x = start.x + (end.x - start.x) * p, y = start.y + (end.y - start.y) * p - Math.sin(Math.PI * p) * box.height * .13; ctx.clearRect(0, 0, box.width, box.height); const a = Math.atan2(end.y - start.y - Math.PI * Math.cos(Math.PI * p) * box.height * .13, end.x - start.x); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = "#805535"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.fillStyle = "#c3d2c0"; ctx.fillRect(-31, -4, 10, 8); ctx.restore(); if (p < 1) frame = requestAnimationFrame(tick); else finish(); } frame = requestAnimationFrame(tick);
  }
  $("shoot").onclick = shoot; $("next").onclick = () => { if (!flying) { if (!solved) { round[mode] = (Number(round[mode]) || 0) + 1; write(A, round); } setRound(); hear(); } }; $("hear").onclick = hear;
  document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { if (flying) return; mode = b.dataset.mode; document.querySelectorAll("[data-mode]").forEach(a => a.setAttribute("aria-pressed", String(a === b))); $("store").hidden = true; $("practice").hidden = false; setRound(); hear(); });
  const items = [["bow", "Practice bow", 55], ["arrows", "Practice arrows", 20], ["quiver", "Field quiver", 35], ["camo", "Woodland camo jacket", 65]];
  function store() { let s = read(K); s.owned = Array.isArray(s.owned) ? s.owned : []; s.equipped = s.equipped || {}; $("shop").replaceChildren(); for (const [id, name, price] of items) { let card = document.createElement("article"), img = document.createElement("img"), title = document.createElement("b"), status = document.createElement("small"), b = document.createElement("button"), tryOn = document.createElement("button"); img.src = "assets/gear-" + id + "-v23.webp"; img.alt = name; title.textContent = name; status.textContent = s.owned.includes(id) ? "Owned" : price + " coins"; b.textContent = s.owned.includes(id) ? s.equipped[id] ? "Take off" : "Put on" : "Buy"; b.disabled = !s.owned.includes(id) && (+s.coins || 0) < price; b.onclick = () => { let fresh = read(K); fresh.owned = Array.isArray(fresh.owned) ? fresh.owned : []; fresh.equipped = fresh.equipped || {}; if (!fresh.owned.includes(id)) { if ((+fresh.coins || 0) < price) return; fresh.coins -= price; fresh.owned.push(id); fresh.equipped[id] = true; } else fresh.equipped[id] = !fresh.equipped[id]; write(K, fresh); store(); updateCoins(); }; tryOn.textContent = "Preview"; tryOn.onclick = () => { img.style.aspectRatio = img.style.aspectRatio === "1 / 1" ? "1.6" : "1 / 1"; }; card.append(img, title, status, b, tryOn); $("shop").append(card); } }
  $("storeToggle").onclick = () => { if (flying) return; $("practice").hidden = true; $("store").hidden = false; store(); }; $("backRange").onclick = () => { $("store").hidden = true; $("practice").hidden = false; range3d?.resize(); }; window.addEventListener("storage", updateCoins); updateCoins();

  function enable2D() {
    try { range3d?.dispose?.(); } catch (_) {}
    range3d = null;
    rangeEl.classList.remove("range3d", "range3d-ready", "drawn");
    rangeEl.classList.add("fallback2d");
    const canvas3d = document.getElementById("range3d");
    if (canvas3d) canvas3d.remove();
    $("flight").style.display = "block";
    const bow = rangeEl.querySelector(".bowview");
    if (bow) bow.style.display = "block";
    nodes.forEach((b, j) => {
      b.style.left = [1, 35, 68][j] + "%";
      b.style.top = "";
      b.style.width = "";
      b.style.height = "";
    });
  }
  function boot3D() {
    if (!window.EzraArcheryRange?.webglOK()) { enable2D(); setRound(); hear(); return; }
    range3d = window.EzraArcheryRange.start(rangeEl, {
      targetNodes: nodes,
      onReady: () => { rangeEl.classList.add("range3d-ready"); range3d.setLabels(targets); range3d.select(selected); },
      onError: () => { enable2D(); setRound(); }
    });
    if (!range3d) { enable2D(); }
    else {
      rangeEl.classList.add("range3d");
      $("flight").style.display = "none";
      const bow = rangeEl.querySelector(".bowview");
      if (bow) bow.style.display = "none";
      setTimeout(() => {
        if (range3d && !range3d.stats?.ready) { enable2D(); setRound(); }
      }, 12000);
    }
    setRound(); hear();
  }
  boot3D();
  window.EzraArchery = { get correct() { return correct; }, get targets() { return targets; }, get solved() { return solved; }, get mode() { return mode; }, get selected() { return selected; }, get drawn() { return drawn; }, get flying() { return flying; }, get fps() { return range3d?.stats?.fps || 0; }, get range() { return range3d; } };
})();
