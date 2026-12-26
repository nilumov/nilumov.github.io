/* The dog on the homepage. Three seconds after the page has loaded, a box draws itself around "Contact" in the menu and
   rattles. The dog puts its head out, jumps at the cursor, bites it, hops back under the menu with it and walks to "All
   work", dragging the cursor behind on a lead. It holds the cursor there for a moment: a click then opens All work. It comes once per page load, and lets go if you pull the mouse well
   away, press a mouse button, scroll or press Escape. Mouse only, and off when the visitor prefers reduced motion.
   To take it out, remove this file's line from index.html. */
{
const AFTER = 3000, HOLD = 2600; // milliseconds: before it comes out, and how long it holds the cursor on All work
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k, soft = x => 1 - (1 - x) ** 3, sway = x => x * x * (3 - 2 * x);
const WIDE = 100, TALL = 94, MOUTH = [84, 57], HEAD = 88, SIZE = 54, SMALL = .88; // HEAD: how much of it looks out; SMALL: its size inside the box
const PACE = 105, LEAD = 60, STEP = 9; // the walk: speed and length of the lead in pixels, and how far a paw reaches in the drawing's units
const HIPS = [[41, .5], [62, 0], [34, 0], [56, .5]]; // where each leg sits, and when it steps. Far legs first; opposite legs move together
// A round, sleepy puppy with one black ear and one white. "doze" is its eyes shut.
const DRAWING = `<svg viewBox="0 0 ${WIDE} ${TALL}"><g class="all">
  <g class="legs">${HIPS.map(() => `<g><line/><line/></g>`).join("")}</g>
  <g class="top"><path class="tail" d="M27 75C18 68 10 71 12 77C14 83 22 82 28 82Z"/>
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
  </g><path class="snap" d="M98 24L104 17M103 38L111 36M101 54L108 59"/>
</g><path class="lead edge"/><path class="lead"/></svg>`;

// box: the menu link it lives in. goal: the link it pulls to. here(): whether the homepage is showing.
window.dogIn = (cursor, { box, goal, here }) => {
  const el = document.createElement("div"); el.className = "pup"; el.setAttribute("aria-hidden", "true"); el.innerHTML = DRAWING; document.body.append(el);
  const all = el.querySelector(".all"), eye = el.querySelector(".eye"), svg = el.firstChild, top = el.querySelector(".top"), legs = [...el.querySelectorAll(".legs g")], leads = [...el.querySelectorAll(".lead")], evs = new AbortController(), sig = { signal: evs.signal };
  let state = "wait", t = 0, then = 0, raf = 0, face = -1, out = 0, px = 0, py = 0, from = [0, 0], held = [0, 0], start = [0, 0], turn = -1, gait = 0, ring = [0, 0], drop = 0, busy = 0;
  const HELD = ["bite", "carry", "walk", "hop", "sit"];
  const to = s => { state = s; t = 0; el.className = `pup ${s}` };
  const letGo = () => { box.classList.remove("pen", "rattle"); goal.classList.remove("pen"); cursor.drop() };
  const stop = () => { state = "gone"; clearInterval(poll); cancelAnimationFrame(raf); evs.abort(); letGo(); el.remove() };
  const leave = () => { if (["box", "peek", "duck"].includes(state)) return stop(); if (state === "leap" || HELD.includes(state)) { letGo(); start = [px, py]; to("off") } };
  addEventListener("keydown", e => { if (e.key === "Escape") leave() }, sig);
  addEventListener("wheel", () => { busy = performance.now(); if (HELD.includes(state)) leave() }, { passive: true, ...sig });
  addEventListener("pointerdown", () => { busy = performance.now(); if (state === "leap" || HELD.includes(state) && state !== "sit") leave() }, sig);
  addEventListener("hashchange", leave, sig);
  // While it holds the cursor on All work, that is what a click means, wherever the mouse itself is.
  addEventListener("click", e => { if (state === "sit" && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); leave(); goal.click() } }, { capture: true, ...sig });

  // The box around the link, as drawn by .bx in style.css
  const den = () => { const r = box.getBoundingClientRect(); return { left: r.left - 9, top: r.top + 7, bottom: r.bottom - 7 } };
  // Where the cursor ends up: against the box around All work, on the far side from where the dog walked in.
  const way = () => goal.getBoundingClientRect().left < box.getBoundingClientRect().left ? -1 : 1;
  const end = () => { const r = goal.getBoundingClientRect(); return [way() < 0 ? r.left - 7 : r.right + 7, r.top + r.height / 2 + 3] };
  const K = SIZE / WIDE, floor = () => { const r = box.getBoundingClientRect(); return r.top + r.height / 2 + 73 }; // the dog walks just under the menu
  const mouth = f => [(WIDE / 2 + (MOUTH[0] - WIDE / 2) * f) * K, MOUTH[1] * K];
  // The hand that holds the mouse still has some say: the cursor strains a little towards it.
  const pull = () => { const a = [cursor.mouse[0] - held[0], cursor.mouse[1] - held[1]], far = Math.hypot(...a), k = Math.min(20, far * .12) / (far || 1); return { far, x: a[0] * k, y: a[1] * k } };
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(50, now - then); then = now; t += dt;
    const b = den(), mouse = cursor.mouse; let size = 1, lean = 0, right = 0, low = 0;
    turn += (face - turn) * (1 - Math.exp(-dt / 45)); let lift = 0, nod = 0;
    if (state === "box") { if (t > 760) { box.classList.remove("rattle"); to("peek") } return }
    if (state === "peek" || state === "duck") {
      // Only its head shows, out of the side of the box. It is half asleep, then sees the mouse, and pulls back in before it jumps.
      size = SMALL; const k = SIZE * size / WIDE;
      out += ((state === "peek" ? 1 : .3) - out) * (1 - Math.exp(-dt / (state === "peek" ? 110 : 60)));
      px = b.left - HEAD * k * out; py = (b.top + b.bottom) / 2 - 36 * k;
      right = Math.max(0, px + WIDE * k - b.left); low = Math.max(0, py + TALL * k - b.bottom);
      const dx = mouse[0] - px, dy = mouse[1] - py, d = Math.hypot(dx, dy) || 1;
      face = turn = -1; eye.setAttribute("transform", `translate(${-2 * dx / d} ${2 * dy / d})`);
      if (state === "peek" && t > 1550) to("duck"); else if (state === "duck" && t > 210) { start = [px, py]; to("leap") }
    } else if (state === "leap") {
      const at = cursor.at, far = Math.hypot(at[0] - start[0], at[1] - start[1]), x = clamp(t / clamp(far * .7, 380, 640), 0, 1), e = sway(x);
      face = turn = at[0] > start[0] + SIZE / 2 ? 1 : -1;
      const m = mouth(face); size = mix(SMALL, 1, soft(x));
      px = mix(start[0], at[0] - m[0], e); py = mix(start[1], at[1] - m[1], e) - Math.sin(Math.PI * x) * Math.min(60, far * .16);
      lean = -16 * Math.sin(Math.PI * x);
      if (x < .3) { right = Math.max(0, px + SIZE * size - b.left); low = x < .12 ? Math.max(0, py + TALL * SIZE * size / WIDE - b.bottom) : 0 }
      if (x === 1) { box.classList.remove("pen"); from = [...at]; held = [...mouse]; to("bite") }
    } else if (state === "bite") {
      // Teeth in, and a good shake
      el.classList.toggle("bit", t < 220);
      const m = mouth(turn), a = Math.sin(t / 14) * 2 * (1 - t / 340); ring = [from[0] + a, from[1]]; px = ring[0] - m[0]; py = ring[1] - m[1]; lean = a * 3; cursor.put(...ring);
      if (t > 340) { start = [px, py]; to("carry") }
    } else if (state === "carry") {
      // Back under the menu in one jump, with the cursor in its mouth
      const r = box.getBoundingClientRect(), land = [r.left + r.width / 2 - SIZE / 2, floor() - TALL * K], far = Math.hypot(land[0] - start[0], land[1] - start[1]);
      const x = clamp(t / clamp(far * .8, 400, 720), 0, 1), e = sway(x); face = way();
      if (pull().far > 240) return leave();
      px = mix(start[0], land[0], e); py = mix(start[1], land[1], e) - Math.sin(Math.PI * x) * Math.min(56, 14 + far * .12); lean = 12 * Math.sin(Math.PI * x);
      const m = mouth(turn); ring = [px + m[0], py + m[1]]; cursor.put(...ring);
      if (x === 1) { drop = 0; to("walk") }
    } else if (state === "walk") {
      // It leans in and walks. The cursor drops to the ground, the lead goes tight, and it is dragged along.
      const g = end(), h = pull(), d = face = way(), f = floor(), effort = clamp((h.far - 40) / 180, 0, 1);
      if (h.far > 240) return leave();
      el.classList.toggle("hard", effort > .15);
      const surge = .72 + .56 * Math.sin(gait * Math.PI * 2) ** 2, go = PACE * (1 - .5 * effort) * clamp(t / 260, 0, 1) * surge * dt / 1000;
      px += d * go; gait += (go + effort * PACE * .5 * dt / 1000) * .55 / (2 * STEP * K); // paws keep pace with the ground, and slip when you pull back
      const step = Math.abs(Math.sin(gait * Math.PI * 2)); lift = -7 - 1.8 * step; nod = 4 + 5 * effort + 2 * Math.sin(gait * Math.PI * 2);
      py = f - TALL * K;
      legs.forEach((l, i) => {
        const [hip, off] = HIPS[i], q = (gait + off) % 1, down = q < .55, reach = down ? mix(STEP, -STEP, q / .55) : mix(-STEP, STEP, sway((q - .55) / .45)), up = down ? 0 : 7 * Math.sin(Math.PI * (q - .55) / .45);
        for (const n of l.children) { n.setAttribute("x1", hip); n.setAttribute("y1", 72); n.setAttribute("x2", hip + reach); n.setAttribute("y2", 87 - up) }
      });
      const a = nod / 57.3, mx = 45 + (MOUTH[0] - 3 - 45) * Math.cos(a) - (MOUTH[1] - 88) * Math.sin(a), my = 88 + (MOUTH[0] - 3 - 45) * Math.sin(a) + (MOUTH[1] - 88) * Math.cos(a) + lift; // where the mouth is now
      const jaw = [px + (WIDE / 2 + (mx - WIDE / 2) * turn) * K, py + my * K], low_ = f - 11;
      drop += dt * .0011 * dt; ring[1] = Math.min(low_, ring[1] + drop * 6 + .4);
      const reach = Math.sqrt(Math.max(0, LEAD ** 2 - (ring[1] - jaw[1]) ** 2)), slack = LEAD - Math.hypot(ring[0] - jaw[0], ring[1] - jaw[1]);
      if ((jaw[0] - ring[0]) * d > reach) ring[0] = jaw[0] - d * reach;
      const cx = ring[0] + h.x, cy = ring[1] + h.y - (slack < 2 ? step * 1.6 : 0); cursor.put(cx, cy);
      // The lead, drawn in the dog's own units: it sags while it is loose, and stops at the edge of the ring.
      const lx = WIDE / 2 + (((cx - px) / K) - WIDE / 2) / (Math.abs(turn) > .3 ? turn : d), ly = (cy - py) / K, dx = lx - mx, dy = ly - my, l = Math.hypot(dx, dy) || 1, cut = Math.max(0, 1 - 12 / K / l), ex = mx + dx * cut, ey = my + dy * cut;
      leads.forEach(n => n.setAttribute("d", `M${mx} ${my}Q${(mx + ex) / 2} ${(my + ey) / 2 + 4 + clamp(slack, 0, 30) * .3} ${ex} ${ey}`));
      goal.classList.toggle("pen", (ring[0] - g[0]) * d > -40);
      if ((ring[0] - g[0]) * d >= 0) { start = [px, py]; from = [cx, cy]; to("hop") }
    } else if (state === "hop") {
      // Round it turns, takes the cursor back in its mouth, and hangs it on the box around All work.
      const g = end(), x = clamp(t / 460, 0, 1), e = sway(clamp((x - .25) / .75, 0, 1)); face = -way(); const m = mouth(turn), z = [g[0] - mouth(face)[0], g[1] - m[1]];
      if (pull().far > 240) return leave();
      px = mix(start[0], z[0], sway(x)); py = mix(start[1], z[1], e) - Math.sin(Math.PI * e) * 12; lean = -10 * Math.sin(Math.PI * e);
      const k = soft(clamp(x / .45, 0, 1)); cursor.put(mix(from[0], px + m[0], k), mix(from[1], py + m[1], k), x > .8);
      if (x === 1) { held = [...mouse]; to("sit") }
    } else if (state === "sit") {
      const g = end(), m = mouth(turn); px = g[0] - m[0]; py = g[1] - m[1]; cursor.put(...g, true);
      if (t > HOLD || Math.hypot(mouse[0] - held[0], mouse[1] - held[1]) > 110) return leave();
    } else if (state === "off") { // away over the top of the window
      const x = clamp(t / 460, 0, 1); px = start[0] - 70 * face * x; py = mix(start[1], -TALL - 30, x * x) - 24 * Math.sin(Math.PI * x); lean = 20 * x;
      if (x === 1) return stop();
    }
    el.style.cssText = `--w:${SIZE * size}px;visibility:visible;transform:translate(${px}px,${py}px);${right || low ? `clip-path:inset(-60px ${right || -60}px ${low || -60}px -60px)` : ""}`;
    svg.style.transform = `scaleX(${turn})`; top.setAttribute("transform", `translate(0 ${lift}) rotate(${nod} 45 88)`); all.setAttribute("transform", `rotate(${lean} ${MOUTH})`);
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
