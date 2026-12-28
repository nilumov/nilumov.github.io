/* Motion for the whole site: opening, cursor, rolling letters, grain, and the
   clip that travels from page to page. All of it is off when the visitor prefers reduced motion. */
{
let hand = null; // the cursor, for anything that wants to take hold of it
const still = matchMedia("(prefers-reduced-motion: reduce)");
const inOut = x => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? 2 ** (20 * x - 10) / 2 : 1 - 2 ** (-20 * x + 10) / 2;
const wait = ms => new Promise(r => setTimeout(r, ms));
const make = (cls, html = "", to = document.body) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html; e.setAttribute("aria-hidden", "true"); to.append(e); return e };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* Read media as blobs so the browser always lets WebGL use the pixels. */
const files = {};
const local = url => files[url] ??= fetch(url).then(r => r.ok ? r.blob() : Promise.reject()).then(URL.createObjectURL).catch(() => url);

/* A full-canvas shader. Returns null when WebGL is not available. */
function quad(cv, frag, names) {
  const gl = cv.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [k, src] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const texture = () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const size = (w, h) => { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) } };
  return { gl, texture, size, U: Object.fromEntries(names.map(n => [n, gl.getUniformLocation(pr, n)])) };
}

/* ── Rolling letters ──────────────────────────────────── */
// Letters rise one after another. `start` lets several labels continue the same run.
function chars(text, start = 0) {
  let i = start;
  return String(text).split(" ").map(w => `<span class="wd">${[...w].map(c => `<span class="ch" style="--i:${i++}">${esc(c)}</span>`).join("")}</span>`).join(" ");
}
// The old letters fall out of the line as the new ones come in.
function roll(el, text, start = 0) {
  if (still.matches) return void (el.textContent = text);
  const had = [...el.children].filter(c => c.className === "wd").map(c => c.outerHTML).join(" "), size = getComputedStyle(el).fontSize;
  el.innerHTML = chars(text, had ? start + 5 : start);
  if (!had) return;
  const was = document.createElement("span");
  was.className = "was"; was.style.fontSize = size; was.innerHTML = had; el.append(was);
  setTimeout(() => was.remove(), 460);
}

/* ── Grain ────────────────────────────────────────────── */
{
  const c = document.createElement("canvas"); c.width = c.height = 180;
  const x = c.getContext("2d"), d = x.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 }
  x.putImageData(d, 0, 0);
  make("grain").style.backgroundImage = `url(${c.toDataURL()})`;
}

/* ── Cursor (mouse only) ──────────────────────────────── */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !still.matches) {
  // A thin ring that trails the mouse. It fills on anything clickable, and turns into a word over a film.
  // On the homepage it opens into a labelled disc instead.
  const cur = make("cur", "<b></b><p></p><u></u>"), [, tag, disc] = cur.children, home = () => document.body.dataset.view === "home";
  let word = "", x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0, then = 0, held = false;
  const step = now => {
    if (held) return void (raf = 0);
    const k = 1 - Math.exp(-Math.min(60, now - then) / (home() ? 61 : 130)); then = now;
    x += (tx - x) * k; y += (ty - y) * k;
    cur.style.translate = `${x}px ${y}px`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .1 ? requestAnimationFrame(step) : 0;
  };
  const read = el => {
    if (el?.tagName === "IFRAME") return void (cur.style.opacity = 0);
    const label = el?.closest?.("[data-cur]")?.dataset.cur || "";
    cur.classList.toggle("home", home());
    if (home()) { if (label && label !== word) disc.innerHTML = chars(word = label) }
    else if (label !== word) roll(tag, word = label);
    cur.classList.toggle("say", !!label);
    cur.classList.toggle("dot", !label && !!el?.closest?.(home() ? "a, button, input" : "a, button"));
  };
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    tx = e.clientX; ty = e.clientY;
    if (held) return;
    if (!on) { on = true; x = tx; y = ty; document.documentElement.classList.add("has-cur") }
    cur.style.opacity = 1; read(e.target);
    if (!raf) { then = performance.now() - 16; raf = requestAnimationFrame(step) }
  }, { passive: true });
  addEventListener("scroll", () => { if (on && !held) read(document.elementFromPoint(tx, ty)) }, { passive: true });
  addEventListener("click", () => setTimeout(() => { if (on && !held) read(document.elementFromPoint(tx, ty)) }, 60));
  addEventListener("view", () => { word = ""; tag.textContent = ""; if (on && !held) read(document.elementFromPoint(tx, ty)) });
  addEventListener("pointerdown", () => cur.classList.add("press")); addEventListener("pointerup", () => cur.classList.remove("press"));
  addEventListener("mouseover", e => { if (e.target.tagName === "IFRAME") cur.style.opacity = 0 });
  document.documentElement.addEventListener("mouseleave", () => { if (!held) cur.style.opacity = 0 });
  // Something on the page can take hold of the ring: it then goes where it is put, until it is let go and chases the mouse again.
  hand = {
    get on() { return on }, get mouse() { return [tx, ty] }, get at() { return [x, y] },
    put(a, b, there) { held = true; x = a; y = b; cur.style.opacity = 1; cur.style.translate = `${x}px ${y}px`; cur.classList.toggle("home", home()); cur.classList.remove("say"); cur.classList.toggle("dot", !!there) },
    drop() { if (!held) return; held = false; read(document.elementFromPoint(tx, ty)); if (!raf) { then = performance.now() - 16; raf = requestAnimationFrame(step) } },
  };
}

/* ── The travelling clip ──────────────────────────────── */
// Lifts a picture off one page and carries it to its place on the next, still playing.
// `lines` adds the four guide lines: "draw" runs them in from the edges, "on" starts with them in place.
function ghost({ rect, media, pic, over, lines, hide }) {
  const f = make("fly", `${pic ? `<img src="${esc(pic)}" alt="">` : ""}<canvas></canvas>${over ? `<img class="over-pic" src="${esc(over)}" alt="">` : ""}`);
  const g = lines ? make("guides", "<i></i><i></i><i></i><i></i>") : null, ls = g ? [...g.children] : [];
  const cv = f.querySelector("canvas"), cx = cv.getContext("2d"), top = f.querySelector(".over-pic");
  let at = rect, raf = 0, dead = false;
  const frame = () => {
    if (media?.readyState >= 2 && media.videoWidth) {
      const w = Math.min(1280, media.videoWidth), h = Math.round(w * media.videoHeight / media.videoWidth);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
      cx.drawImage(media, 0, 0, w, h);
    }
    raf = requestAnimationFrame(frame);
  };
  const set = r => {
    at = { left: r.left, top: r.top, width: r.width, height: r.height };
    for (const k in at) f.style[k] = at[k] + "px";
    if (g) { ls[0].style.top = at.top + "px"; ls[1].style.top = at.top + at.height + "px"; ls[2].style.left = at.left + "px"; ls[3].style.left = at.left + at.width + "px" }
  };
  set(rect); frame(); if (hide) f.style.visibility = "hidden";
  if (lines === "draw") ls.forEach((l, i) => l.animate([{ scale: i < 2 ? "0 1" : "1 0" }, { scale: "1 1" }], { duration: 760, delay: i * 45, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" }));
  // Measures the destination on every step, so scrolling or resizing on the way cannot misplace it.
  const glide = (to, ms, ease = inOut) => new Promise(done => {
    const a = at, t0 = performance.now(); let over = false;
    const end = () => { if (!over) { over = true; if (!dead) set(to()); done() } };
    const step = now => {
      if (over || dead) return end();
      const x = Math.min(1, Math.max(0, now - t0) / ms), k = ease(x), b = to(), mix = n => a[n] + (b[n] - a[n]) * k;
      set({ left: mix("left"), top: mix("top"), width: mix("width"), height: mix("height") });
      if (x < 1) requestAnimationFrame(step); else end();
    };
    requestAnimationFrame(step); setTimeout(end, ms + 500);
  });
  const kill = () => { dead = true; cancelAnimationFrame(raf); f.remove(); g?.remove() };
  return {
    get rect() { return at }, set, kill,
    show() { f.style.visibility = "" },
    press(k, ms) { const r = at; return glide(() => ({ left: r.left + r.width * (1 - k) / 2, top: r.top + r.height * (1 - k) / 2, width: r.width * k, height: r.height * k }), ms) },
    go(to, ms) { top?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * .5, delay: ms * .4, fill: "both" }); return glide(to, ms) },
    // Hand over to the real picture underneath.
    land(keep) {
      cancelAnimationFrame(raf);
      if (g && keep) g.remove();
      else ls.forEach((l, i) => l.animate([{ scale: "1 1" }, { scale: i < 2 ? "0 1" : "1 0" }], { duration: 620, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" }));
      f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "both" });
      setTimeout(() => { f.remove(); g?.remove() }, 660);
    },
    fade() {
      f.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".94" }], { duration: 420, easing: "ease-out", fill: "both" });
      ls.forEach(l => l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "both" }));
      setTimeout(kill, 440);
    },
  };
}

/* ── Opening: the films dissolve slowly into each other while the name spells itself ── */
// The name spells itself on a turning cube while the page loads: each letter comes in over one edge and leaves over another.
const SPELL = [["n", "R", "T"], ["i", "B", "R"], ["l", "L", "T"], ["u", "B", "L"], ["m", "R", "T"], ["o", "B", "L"], ["v", "R", "T"]];
const nepali = n => String(n).replace(/\d/g, d => "०१२३४५६७८९"[d]) + "%"; // the loading count, in Nepali numerals
const EDGE = { R: ["translateX(100%) rotateY(90deg)", "left"], L: ["translateX(-100%) rotateY(-90deg)", "right"], T: ["translateY(-100%) rotateX(90deg)", "bottom"], B: ["translateY(100%) rotateX(-90deg)", "top"] };
const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
function spell(cube, beat) {
  const n = SPELL.length, easing = "cubic-bezier(.83,0,.17,1)";
  return SPELL.map(([c, a, b], k) => {
    const e = cube.children[k]; e.style.transformOrigin = `${EDGE[a][1]} ${EDGE[b][1]}`.split(" ").sort((x, y) => /top|bottom/.test(x) - /top|bottom/.test(y)).join(" ");
    return e.animate([{ offset: 0, opacity: 0, transform: EDGE[a][0], easing }, { offset: 1 / n, opacity: 1, transform: "none", easing }, { offset: 2 / n, opacity: .5, transform: EDGE[b][0] }, { offset: 2 / n, opacity: 0, transform: EDGE[b][0] }, { offset: 1, opacity: 0, transform: EDGE[b][0] }], { duration: beat * n, delay: beat * k, iterations: Infinity });
  });
}

async function opening({ stills, still: end, extra = [], left, right, target, land }) {
  let seen; try { seen = sessionStorage.getItem("opened"); sessionStorage.setItem("opened", "1") } catch {}
  if (seen || still.matches) return;
  const root = document.documentElement; root.classList.add("opening", "arriving");
  const el = make("open", `<canvas></canvas><p>${chars(left)}</p><p>${chars(right)}</p><div class="cube any">${SPELL.map(([c]) => `<i class="is-${c}">${c}</i>`).join("")}</div><p class="pct"><b lang="ne">०%</b></p><p>${chars("Skip", 14)}</p>`);
  const cv = el.firstChild, cube = el.querySelector(".cube"), pct = el.querySelector(".pct b");
  const from = Math.floor(Math.random() * stills.length); stills = [...stills.slice(from), ...stills.slice(0, from)].slice(0, 4); // a different few each visit
  const ready = [], used = new Set(); let done = 0, skip = false, last = null; const total = stills.length + extra.length + 1;
  const load = (s, keep) => local(s).then(u => { const m = new Image(); m.src = u; return m.decode().then(() => keep(m)) }).catch(() => {}).finally(() => done++);
  stills.forEach((s, i) => load(s, m => ready[i] = m)); load(end, m => last = m);
  extra.forEach(s => local(s).finally(() => done++));
  const quit = () => skip = true;
  addEventListener("pointerdown", quit, { once: true }); addEventListener("keydown", quit, { once: true });
  await Promise.race([document.fonts?.load("800 20px Anybody", "nilumov").catch(() => {}), wait(700)]);
  // The name is spelled once, unhurried, with a new picture under every second letter
  const CUT = 560, MIN = CUT * SPELL.length, HOLD = CUT * 2, FADE = 760, SHADE = .28, turns = spell(cube, CUT), t0 = performance.now(), DPR = Math.min(devicePixelRatio, 2), cx = cv.getContext("2d");
  const size = (w, h) => { w = Math.round(w * DPR); h = Math.round(h * DPR); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } cx.imageSmoothingQuality = "high" };
  // Fills the screen without stretching. `k` is how far the picture has come in, `z` how close it is.
  const paint = (img, k = 1, z = 1) => {
    if (!img || k <= 0) return;
    const W = cv.width, H = cv.height, s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * z, w = img.naturalWidth * s, h = img.naturalHeight * s;
    cx.globalAlpha = k; cx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); cx.globalAlpha = 1;
  };
  const shade = k => { cx.fillStyle = `rgba(0,0,0,${k})`; cx.fillRect(0, 0, cv.width, cv.height) };
  const near = (s, t) => 1.1 - .06 * Math.min(1, (t - s.at) / (HOLD + FADE)); // one slow, steady pull back
  let was = null, shown = null, beat = 0, count = 0, then = t0, zoom = 1;
  await new Promise(end => {
    const tick = now => {
      const t = turns[0].currentTime || 0, p = skip || now - t0 > 7000 ? 1 : Math.min(done / total, t / MIN), list = ready.filter(m => m && !used.has(m));
      if (list.length && (!shown || t - shown.at >= HOLD && t < MIN - FADE)) { was = shown; shown = { img: list[0], at: t }; used.add(list[0]) }
      size(innerWidth, innerHeight); cx.clearRect(0, 0, cv.width, cv.height);
      if (was) paint(was.img, 1, near(was, t)); if (shown) paint(shown.img, smooth((t - shown.at) / FADE), zoom = near(shown, t)); shade(SHADE);
      count += (p - count) * (1 - Math.exp(-(now - then) / 110)); then = now; if (p >= 1 && count > .985) count = 1; // counts up evenly, however the files arrive
      pct.textContent = nepali(Math.round(count * 100));
      // Leave only as a letter lands, so no turn is cut in half.
      const b = Math.floor(t / CUT), landed = b > beat; beat = b;
      if (p >= 1 && (skip || landed)) { pct.textContent = nepali(100); end() } else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  removeEventListener("pointerdown", quit); removeEventListener("keydown", quit);
  // The picture shrinks into the frame, and the first film opens in it on the way.
  const full = shown?.img || last, to = target(), W = innerWidth, H = innerHeight, ms = skip ? 500 : 1150, s0 = performance.now();
  el.classList.add("out"); if (skip) el.classList.add("cut"); else turns.forEach((a, k) => { if (k !== (beat - 1) % SPELL.length) a.cancel() });
  root.classList.remove("opening");
  if (full) await new Promise(end => {
    const go = now => {
      const x = Math.min(1, Math.max(0, now - s0) / ms), e = x < .5 ? 8 * x ** 4 : 1 - ((-2 * x + 2) ** 4) / 2, mix = (a, b) => a + (b - a) * e;
      const w = mix(W, to.width), h = mix(H, to.height);
      cv.style.cssText = `left:${mix(0, to.left)}px;top:${mix(0, to.top)}px;width:${w}px;height:${h}px`;
      size(w, h); paint(full, 1, mix(zoom, 1)); paint(last, smooth((e - .3) / .6)); shade(SHADE * (1 - e));
      if (x < 1) requestAnimationFrame(go); else end();
    };
    requestAnimationFrame(go);
  });
  await Promise.race([land(), wait(400)]);
  el.remove(); root.classList.remove("arriving");
}

window.FX = { local, quad, chars, roll, ghost, inOut, wait, opening, cursor: hand };
}
