/* The dog on the homepage. Three seconds after the page has loaded, a box draws itself around "Contact" in the menu and
   rattles. The dog puts its head out, jumps at the cursor, bites it and tugs it over to "All work". It holds the cursor
   there for a moment: a click then opens All work. It comes once per page load, and lets go if you pull the mouse well
   away, press a mouse button, scroll or press Escape. Mouse only, and off when the visitor prefers reduced motion.
   To take it out, remove this file's line from index.html. */
{
const AFTER = 3000, HOLD = 2600; // milliseconds: before it comes out, and how long it holds the cursor on All work
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k, soft = x => 1 - (1 - x) ** 3, sway = x => x * x * (3 - 2 * x);
const WIDE = 100, TALL = 94, MOUTH = [84, 57], HEAD = 88, SIZE = 54, SMALL = .88; // HEAD: how much of it looks out; SMALL: its size inside the box
// A round, sleepy puppy with one black ear and one white. "doze" is its eyes shut.
const DRAWING = `<svg viewBox="0 0 ${WIDE} ${TALL}"><g class="all">
  <path class="tail" d="M27 75C18 68 10 71 12 77C14 83 22 82 28 82Z"/>
  <g class="far"><ellipse class="leg a" cx="43" cy="87" rx="6.5" ry="4.6"/><ellipse class="leg b" cx="60" cy="87" rx="6.5" ry="4.6"/></g>
  <path class="body" d="M34 56C21 63 18 84 32 87H53C66 85 66 66 58 57Z"/>
  <g class="near"><ellipse class="leg b" cx="33" cy="88" rx="7" ry="4.8"/><ellipse class="leg a" cx="53" cy="88" rx="7" ry="4.8"/></g>
  <g class="head">
    <path class="jaw" d="M66 58C68 70 85 69 88 54Z"/>
    <path class="white" d="M63 12C67 3 80 4 82 12C83 17 80 21 77 22Z"/>
    <path class="skull" d="M20 38C19 18 38 8 57 9C79 10 94 23 93 40C92 57 73 65 54 64C34 63 21 55 20 38Z"/>
    <path class="tuft" d="M49 9C47 4 50 1 54 3"/>
    <g class="eye"><ellipse class="ink" cx="58" cy="35" rx="2.5" ry="3.7"/><ellipse class="ink" cx="82" cy="34" rx="2.3" ry="3.5"/></g>
    <path class="doze" d="M53 36C56 39 60 39 63 36M78 35C80 38 84 38 86 35"/><path class="brow" d="M52 26L61 29M79 28L86 25"/>
    <ellipse class="ink" cx="73" cy="43" rx="4.4" ry="3.3"/>
    <path class="smile" d="M66 50C69 53 73 52 73 49C74 52 78 53 80 49"/>
    <path class="ear" d="M33 14C19 15 9 32 13 47C16 57 30 55 32 45C34 35 44 23 33 14Z"/>
  </g>
  <path class="snap" d="M98 24L104 17M103 38L111 36M101 54L108 59"/>
</g></svg>`;

// box: the menu link it lives in. goal: the link it pulls to. here(): whether the homepage is showing.
window.dogIn = (cursor, { box, goal, here }) => {
  const el = document.createElement("div"); el.className = "pup"; el.setAttribute("aria-hidden", "true"); el.innerHTML = DRAWING; document.body.append(el);
  const all = el.querySelector(".all"), eye = el.querySelector(".eye"), svg = el.firstChild, evs = new AbortController(), sig = { signal: evs.signal };
  let state = "wait", t = 0, then = 0, raf = 0, face = -1, out = 0, px = 0, py = 0, from = [0, 0], held = [0, 0], start = [0, 0], tugs = 4, busy = 0;
  const to = s => { state = s; t = 0; el.className = `pup ${s}` };
  const letGo = () => { box.classList.remove("pen", "rattle"); goal.classList.remove("pen"); cursor.drop() };
  const stop = () => { state = "gone"; clearInterval(poll); cancelAnimationFrame(raf); evs.abort(); letGo(); el.remove() };
  const leave = () => { if (["box", "peek", "duck"].includes(state)) return stop(); if (["leap", "tug", "sit"].includes(state)) { letGo(); start = [px, py]; to("off") } };
  addEventListener("keydown", e => { if (e.key === "Escape") leave() }, sig);
  addEventListener("wheel", () => { busy = performance.now(); if (state === "tug" || state === "sit") leave() }, { passive: true, ...sig });
  addEventListener("pointerdown", () => { busy = performance.now(); if (state === "leap" || state === "tug") leave() }, sig);
  addEventListener("hashchange", leave, sig);
  // While it holds the cursor on All work, that is what a click means, wherever the mouse itself is.
  addEventListener("click", e => { if (state === "sit" && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); leave(); goal.click() } }, { capture: true, ...sig });

  // The box around the link, as drawn by .bx in style.css
  const den = () => { const r = box.getBoundingClientRect(); return { left: r.left - 9, top: r.top + 7, bottom: r.bottom - 7 } };
  const end = () => { const r = goal.getBoundingClientRect(); return [face > 0 ? r.left - 7 : r.right + 7, r.top + r.height / 2 + 3] };
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(50, now - then); then = now; t += dt;
    const b = den(), mouse = cursor.mouse; let size = 1, lean = 0, right = 0, low = 0;
    const mouth = f => { const k = SIZE / WIDE; return [(f > 0 ? MOUTH[0] : WIDE - MOUTH[0]) * k, MOUTH[1] * k] };
    if (state === "box") { if (t > 760) { box.classList.remove("rattle"); to("peek") } return }
    if (state === "peek" || state === "duck") {
      // Only its head shows, out of the side of the box. It is half asleep, then sees the mouse, and pulls back in before it jumps.
      size = SMALL; const k = SIZE * size / WIDE;
      out += ((state === "peek" ? 1 : .3) - out) * (1 - Math.exp(-dt / (state === "peek" ? 110 : 60)));
      px = b.left - HEAD * k * out; py = (b.top + b.bottom) / 2 - 36 * k;
      right = Math.max(0, px + WIDE * k - b.left); low = Math.max(0, py + TALL * k - b.bottom);
      const dx = mouse[0] - px, dy = mouse[1] - py, d = Math.hypot(dx, dy) || 1;
      face = -1; eye.setAttribute("transform", `translate(${-2 * dx / d} ${2 * dy / d})`);
      if (state === "peek" && t > 1550) to("duck"); else if (state === "duck" && t > 210) { start = [px, py]; to("leap") }
    } else if (state === "leap") {
      const at = cursor.at, far = Math.hypot(at[0] - start[0], at[1] - start[1]), x = clamp(t / clamp(far * .7, 380, 640), 0, 1), e = sway(x), r = goal.getBoundingClientRect();
      face = r.left + r.width / 2 <= at[0] ? 1 : -1; // it lands on the side it will pull to
      const m = mouth(face); size = mix(SMALL, 1, soft(x));
      px = mix(start[0], at[0] - m[0], e); py = mix(start[1], at[1] - m[1], e) - Math.sin(Math.PI * x) * Math.min(60, far * .16);
      lean = -16 * Math.sin(Math.PI * x);
      if (x < .3) { right = Math.max(0, px + SIZE * size - b.left); low = x < .12 ? Math.max(0, py + TALL * SIZE * size / WIDE - b.bottom) : 0 }
      if (x === 1) { box.classList.remove("pen"); from = [...at]; held = [...mouse]; const g = end(); tugs = clamp(Math.round(Math.hypot(at[0] - g[0], at[1] - g[1]) / 150), 3, 7); to("tug") }
    } else if (state === "tug") {
      const x = clamp((t - 140) / 350, 0, tugs), n = Math.min(tugs - 1, Math.floor(x)), f = x - n, go = (n + soft(clamp((f - .32) / .68, 0, 1))) / tugs;
      const g = end(), pull = [mouse[0] - held[0], mouse[1] - held[1]], far = Math.hypot(...pull);
      el.classList.toggle("bit", t < 200);
      if (far > 240) return leave();
      // The cursor gives a little towards the hand that holds the mouse, and shakes while the dog digs in.
      const give = Math.min(26, far * .14) * (1 - go) / (far || 1), dig = f < .32 && x < tugs ? 1 : 0;
      const cx = mix(from[0], g[0], go) + pull[0] * give + dig * Math.sin(t / 13) * 1.6, cy = mix(from[1], g[1], go) + pull[1] * give, m = mouth(face);
      px = cx - m[0]; py = cy - m[1]; cursor.put(cx, cy, go > .97);
      lean = (clamp(Math.atan2(from[1] - g[1], Math.abs(from[0] - g[0])) * 57.3, -20, 34) + dig * 7) * (1 - go);
      goal.classList.toggle("pen", go > .85);
      if (x === tugs) { held = [...mouse]; to("sit") }
    } else if (state === "sit") {
      const g = end(), m = mouth(face); px = g[0] - m[0]; py = g[1] - m[1]; cursor.put(...g, true);
      if (t > HOLD || Math.hypot(mouse[0] - held[0], mouse[1] - held[1]) > 110) return leave();
    } else if (state === "off") { // away over the top of the window
      const x = clamp(t / 460, 0, 1); px = start[0] - 70 * face * x; py = mix(start[1], -TALL - 30, x * x) - 24 * Math.sin(Math.PI * x); lean = 20 * x;
      if (x === 1) return stop();
    }
    el.style.cssText = `--w:${SIZE * size}px;visibility:visible;transform:translate(${px}px,${py}px);${right || low ? `clip-path:inset(-60px ${right || -60}px ${low || -60}px -60px)` : ""}`;
    svg.style.transform = `scaleX(${face})`; all.setAttribute("transform", `rotate(${lean} ${MOUTH})`);
  };
  // Waits for three seconds on the homepage, and for a mouse that is not in the middle of scrolling or clicking.
  let been = 0, last = performance.now();
  const poll = setInterval(() => {
    const now = performance.now(); been = here() ? been + now - last : 0; last = now;
    if (been < AFTER || !cursor.on || document.hidden || now - busy < 700) return;
    clearInterval(poll); to("box"); box.classList.add("pen", "rattle"); then = now; raf = requestAnimationFrame(frame);
  }, 100);
};
}
