/* The dog on the homepage and on All work. Three seconds after the page has loaded, a box draws itself around "Contact" in the menu and
   something inside struggles to get out for a second: the box bulges and a nose shows. Then it bursts out to the left with a cloud,
   sees the cursor and walks to it. If the mouse moves, it keeps walking after it. Once there it bites the cursor
   and walks to "All work" at the same pace with the cursor on a lead, up beside the box, and draws the cursor in until it
   hovers over it. Then it vanishes in a cloud. It only ever walks: no leaps or hops. It never clicks: if the visitor clicks
   while the cursor rests there, that opens All work. It comes once per page load on each of the two. A mouse press or a scroll while it holds on,
   or Escape, sends it away. Mouse only, and off when the visitor prefers reduced motion.
   The mouse stays the visitor's: pull away and the string stretches, then snaps. The dog curls up for five seconds, watching, and tries again.
   On the homepage it leads to All work, and on All work it leads to Archive (LEADS in app.js). Below, "All work" means either.
   To take it out, remove this file's line from index.html. */
{
const TUG = 70, REST = 5000; // how far the mouse has to pull, in pixels, to snap the string, and how long the dog then sits
const AFTER = 3000, HOLD = 3000; // milliseconds: before it comes out, and how long the cursor stays over All work
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k, sway = x => x * x * (3 - 2 * x);
const WIDE = 100, TALL = 94, MOUTH = [84, 57], HEAD = 88, SIZE = 54, SMALL = .88, K = SIZE / WIDE; // HEAD: how far out of the box it can squeeze; SMALL: its size inside the box
const PACE = 95, REACH = 50, STEP = 9; // the walk: pixels a second, the length of the lead in pixels, and how far a paw reaches in the drawing's units
const HIPS = [[41, .5], [62, 0], [34, 0], [56, .5]]; // where each leg sits, and when it steps. Far legs first; opposite legs move together
// A tiny white puppy: a big round head, one floppy black ear, hardly any face, and a blue collar. "doze" is its eyes shut.
// "curl" is the same puppy curled up on the floor, for when it rests.
const DRAWING = `<svg viewBox="0 0 ${WIDE} ${TALL}"><g class="all">
  <g class="up"><g class="legs">${HIPS.map(() => `<g><line/><line/></g>`).join("")}</g>
  <g class="top"><path class="tail" d="M29 74C21 74 13 69 15 64C17 60 24 63 31 67Z"/>
  <g class="far"><ellipse class="leg a" cx="43" cy="87" rx="6" ry="4.4"/><ellipse class="leg b" cx="59" cy="87" rx="6" ry="4.4"/></g>
  <path class="body" d="M37 56C24 61 21 86 34 87H53C67 86 67 66 60 57Z"/>
  <g class="near"><ellipse class="leg b" cx="34" cy="88" rx="6.500" ry="4.600"/><ellipse class="leg a" cx="53" cy="88" rx="6.500" ry="4.600"/></g>
  <path class="band" d="M37 63C45 69 55 69 63 64"/>
  <g class="head">
    <path class="jaw" d="M68 58C70 68 83 67 86 55Z"/>
    <path class="skull" d="M23 38C22 19 38 9 58 9C80 9 94 22 93 41C92 57 77 65 58 65C38 65 24 56 23 38Z"/>
    <g class="eye"><ellipse class="ink" cx="61" cy="36" rx="2.200" ry="3.600"/><ellipse class="ink" cx="81" cy="36" rx="2.100" ry="3.400"/></g>
    <path class="doze" d="M56 37L64 34.500M78 34.500L85 37"/>
    <ellipse class="ink" cx="73" cy="45" rx="4" ry="3"/>
    <path class="ear" d="M38 13C25 11 12 25 13 43C14 56 28 56 31 45C33 35 40 25 38 13Z"/>
  </g>
  </g></g>
  <g class="curl"><path d="M80 73C88 68 95 73 91 78C89 82 82 82 77 82Z"/>
    <path d="M36 57C40 40 74 38 82 60C88 77 78 88 62 88H44Z"/><path class="fold" d="M75 63C66 63 61 71 66 80"/>
    <path class="band" d="M38 52C50 48 63 55 65 66"/>
    <path d="M18 69C18 54 30 47 43 48C58 49 66 58 65 71C64 84 53 90 40 89C27 89 18 82 18 69Z"/>
    <path class="nap" d="M33 69L40 66M50 65.500L56 67"/><g class="peek"><ellipse class="ink" cx="37" cy="68" rx="2" ry="3.200"/><ellipse class="ink" cx="54" cy="67" rx="2" ry="3.200"/></g>
    <ellipse class="ink" cx="47" cy="75" rx="3.600" ry="2.700"/>
    <path class="ear" d="M26 53C15 52 7 63 8 75C9 86 21 86 23 77C24 69 29 62 26 53Z"/></g>
  <path class="snap" d="M98 24L104 17M103 38L111 36M101 54L108 59"/>
</g><path class="lead edge"/><path class="lead"/></svg>`;

// The cloud it pops out with: round puffs that burst outwards and shrink away. Black ones behind white ones make the outline.
// When it blows to the left, the puffs on the right stay close to the box.
const PUFFS = [[-30, -8, 15], [-20, 14, 14], [0, -19, 15], [3, 18, 15], [23, -12, 14], [26, 11, 13], [-4, 0, 21], [-44, 8, 7], [40, -2, 7], [-18, -29, 6], [18, 31, 6]];
const cloudy = blow => `<svg viewBox="-60 -50 120 100">${[2.4, 0].map(o => PUFFS.map(([x, y, q], i) => `<circle r="${q + o}" style="--x:${blow && x > 0 ? x * .3 : x}px;--y:${y}px;--d:${i % 3 * 35}ms"${o ? ' class="rim"' : ""}/>`).join("")).join("")}<path d="M-52 -26L-60 -33M-58 4H-68M-46 32L-54 39${blow ? "" : "M50 -24L58 -31M54 18L63 23"}M2 -42V-51"/></svg>`;
// One struggle, in milliseconds. It ends in the pop.
const POP = 1000, push = t => .74 * Math.sin(Math.PI / 2 * clamp(t / POP, 0, 1)) ** .7;

// box: the menu link it lives in. goal: the link it pulls to. here(): whether its page is showing.
window.dogIn = (cursor, { box, goal, here }) => {
  const el = document.createElement("div"); el.className = "pup"; el.setAttribute("aria-hidden", "true"); el.innerHTML = DRAWING; document.body.append(el);
  const all = el.querySelector(".all"), eye = el.querySelector(".eye"), svg = el.firstChild, top = el.querySelector(".top"), legs = [...el.querySelectorAll(".legs g")], leads = [...el.querySelectorAll(".lead")], evs = new AbortController(), sig = { signal: evs.signal };
  let state = "wait", t = 0, then = 0, raf = 0, face = -1, turn = -1, px = 0, py = 0, from = [0, 0], held = [0, 0], ring = [0, 0];
  let gait = 0, lift = 0, nod = 0, drop = 0, up = 0, turned = 0, path = [], span = 0, busy = 0, den = null;
  const HELD = ["bite", "walk", "reel", "sit"];
  const to = s => { state = s; t = 0; turned = -400; el.className = `pup ${s}` };
  const letGo = () => { box.classList.remove("pen"); box.style.transform = ""; goal.classList.remove("pen"); cursor.drop() };
  const stop = () => { state = "gone"; clearInterval(poll); cancelAnimationFrame(raf); evs.abort(); letGo(); el.remove() };
  const leave = () => { if (["box", "struggle"].includes(state)) return stop(); if (["pop", "look", "chase", "rest"].includes(state) || HELD.includes(state)) { letGo(); poof(px + SIZE / 2, py + TALL * K / 2); to("off") } };
  addEventListener("keydown", e => { if (e.key === "Escape") leave() }, sig);
  addEventListener("wheel", () => { busy = performance.now(); if (HELD.includes(state)) leave() }, { passive: true, ...sig });
  addEventListener("pointerdown", () => { busy = performance.now(); if (HELD.includes(state) && state !== "sit") leave() }, sig);
  addEventListener("hashchange", leave, sig);
  // While the cursor rests over All work, that is what a click means, wherever the mouse itself is.
  addEventListener("click", e => { if (state === "sit" && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); leave(); goal.click() } }, { capture: true, ...sig });

  const mouth = f => [(WIDE / 2 + (MOUTH[0] - WIDE / 2) * f) * K, MOUTH[1] * K];
  const floor = () => { const r = box.getBoundingClientRect(); return r.top + r.height / 2 + 73 }; // the ground just under the menu
  const over = () => { const r = goal.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }; // where the cursor ends up
  const seat = () => { const r = goal.getBoundingClientRect(), m = mouth(1); return [r.left - 17 - m[0], r.top + r.height / 2 + 7 - m[1]] }; // where the dog ends up: left of the box, facing it
  const out = () => [den.left - 85, den.mid + 11]; // where it lands: just left of the box, under the menu
  // Pulling: the cursor leans towards the mouse, up to the point where the string snaps
  const tug = () => { const a = [cursor.mouse[0] - held[0], cursor.mouse[1] - held[1]]; return { far: Math.hypot(...a), x: a[0] * .45, y: a[1] * .45 } };
  const snap = () => { broken(pose(0)[2]); letGo(); to("rest") };
  // The two halves of the string whip back, one to the dog and one to the cursor, with a few sparks where it broke
  const broken = a => {
    const s = document.createElement("div"), b = cursor.at, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], t0 = performance.now(); s.className = "snapped"; s.setAttribute("aria-hidden", "true"); s.innerHTML = '<svg><path class="edge"/><path/><path class="spark"/></svg>'; document.body.append(s);
    const [edge, line, spark] = s.querySelectorAll("path");
    const half = (p, e, w) => { const x = mix(m[0], p[0], e), y = mix(m[1], p[1], e) + 16 * e * (1 - e), nx = -(y - p[1]) * w, ny = (x - p[0]) * w; return `M${p[0]} ${p[1]}Q${(p[0] + x) / 2 + nx} ${(p[1] + y) / 2 + ny} ${x} ${y}` };
    const go = () => {
      const x = (performance.now() - t0) / 380; if (x >= 1) return s.remove();
      const e = 1 - (1 - x) ** 2, w = .9 * Math.sin(x * 14) * (1 - x), k = 1 - (1 - Math.min(1, x * 1.6)) ** 3;
      const both = half(a, e, w) + half(cursor.at, e, -w); edge.setAttribute("d", both); line.setAttribute("d", both);
      spark.setAttribute("d", x > .62 ? "" : [.4, 1.5, 2.7, 3.9, 5.2].map(q => `M${m[0] + Math.cos(q) * mix(5, 15, k)} ${m[1] + Math.sin(q) * mix(5, 15, k)}L${m[0] + Math.cos(q) * mix(9, 20, k)} ${m[1] + Math.sin(q) * mix(9, 20, k)}`).join(""));
      requestAnimationFrame(go);
    }; go();
  };
  const watch = () => { const dx = cursor.mouse[0] - px - SIZE / 2, dy = cursor.mouse[1] - py - 20, d = Math.hypot(dx, dy) || 1; eye.setAttribute("transform", `translate(${2 * Math.sign(turn) * dx / d} ${2 * dy / d})`) };
  const look = way => { if (way !== face && t - turned > 400) { face = way; turned = t } }; // turns round, but not back and forth
  const poof = (x, y, blow) => { const cloud = document.createElement("div"); cloud.className = blow ? "poof blow" : "poof"; cloud.setAttribute("aria-hidden", "true"); cloud.innerHTML = cloudy(blow); cloud.style.left = x + "px"; cloud.style.top = y + "px"; document.body.append(cloud); setTimeout(() => cloud.remove(), 1000) };

  // Walking: a little push with every step, legs that keep pace with the ground, and where the mouth is while the body bobs
  const stride = dt => PACE * clamp(t / 260, 0, 1) * (.9 + .2 * Math.sin(gait * Math.PI * 2) ** 2) * dt / 1000;
  const tread = go => {
    gait += go * .55 / (2 * STEP * K);
    legs.forEach((l, i) => {
      const [hip, off] = HIPS[i], q = (gait + off) % 1, down = q < .55, reach = down ? mix(STEP, -STEP, q / .55) : mix(-STEP, STEP, sway((q - .55) / .45)), up = down ? 0 : 7 * Math.sin(Math.PI * (q - .55) / .45);
      for (const n of l.children) { n.setAttribute("x1", hip); n.setAttribute("y1", 72); n.setAttribute("x2", hip + reach); n.setAttribute("y2", 87 - up) }
    });
  };
  const pose = tilt => {
    lift = -7 * up - 1.2 * up * Math.abs(Math.sin(gait * Math.PI * 2)); nod = tilt + 1.5 * Math.sin(gait * Math.PI * 2);
    const a = nod / 57.3, x = MOUTH[0] - 48, y = MOUTH[1] - 88, mx = 45 + x * Math.cos(a) - y * Math.sin(a), my = 88 + x * Math.sin(a) + y * Math.cos(a) + lift;
    return [mx, my, [px + (WIDE / 2 + (mx - WIDE / 2) * turn) * K, py + my * K]];
  };
  // The lead, from the mouth to the edge of the ring, drawn in the dog's own units
  const leash = (mx, my, cx, cy, sag) => {
    const lx = WIDE / 2 + ((cx - px) / K - WIDE / 2) / (Math.abs(turn) > .3 ? turn : face), ly = (cy - py) / K, dx = lx - mx, dy = ly - my, l = Math.hypot(dx, dy) || 1, cut = Math.max(0, 1 - 12 / K / l), ex = mx + dx * cut, ey = my + dy * cut;
    leads.forEach(n => n.setAttribute("d", `M${mx} ${my}Q${(mx + ex) / 2} ${(my + ey) / 2 + sag} ${ex} ${ey}`));
  };

  const frame = now => {
    raf = requestAnimationFrame(frame);
    const gap = now - then, dt = Math.min(50, gap), mouse = cursor.mouse; then = now; t += Math.min(250, gap); // steps stay small when frames are slow, but the waits stay true
    up += ((["pop", "look", "chase", "bite", "walk"].includes(state) ? 1 : 0) - up) * (1 - Math.exp(-dt / 90)); // up on its legs, or sitting
    let size = 1, lean = 0, right = 0, low = 0; lift = nod = 0;
    turn += (face - turn) * (1 - Math.exp(-dt / 45));
    if (state === "box") { if (t > 520) to("struggle"); return }
    if (state === "struggle") {
      // Eyes shut, it squeezes out nose first. The box bulges and shakes.
      const e = push(t), k = K * SMALL, shake = e * Math.sin(t / 17); size = SMALL; face = turn = -1;
      px = den.left - HEAD * k * e + shake * 1.6; py = den.mid - 40 * k + shake; lean = shake * 5;
      right = Math.max(0, px + WIDE * k - den.left); low = Math.max(0, py + TALL * k - den.bottom - 5);
      box.style.transform = `translate(${-5 * e + shake * 2.4}px,${shake}px) rotate(${shake * 3}deg) scale(${1 + .1 * e},${1 - .1 * e})`;
      if (t > POP) { box.style.transform = ""; box.classList.remove("pen"); from = [den.left - HEAD * k * push(POP), den.mid - 40 * k]; poof(den.left - 14, den.mid + 8, true); to("pop") }
    } else if (state === "pop") {
      // Out it bursts to the left, with the cloud blowing the same way behind it, and lands on its feet
      const x = clamp(t / 380, 0, 1), e = 1 - (1 - x) ** 3, z = out(); size = mix(SMALL, 1, e);
      px = mix(from[0], z[0], e); py = mix(from[1], z[1], e); lift = -7 * up; tread(0); right = Math.max(0, px + SIZE * size - den.left);
      if (t > 420) to("look");
    } else if (state === "look") {
      // Sees the cursor
      [px, py] = out(); lift = -7 * up; tread(0); watch();
      if (t > 250) look(mouse[0] > px + SIZE / 2 ? 1 : -1);
      if (t > 650) to("chase");
    } else if (state === "chase") {
      // Walks to the cursor, and after it for as long as it moves. It has it when its mouth is on it.
      const at = cursor.at; if ((at[0] - px - SIZE / 2) * face < -14) look(-face);
      const [, , jaw] = pose(0), dx = at[0] - jaw[0], dy = at[1] - jaw[1], d = Math.hypot(dx, dy), go = cursor.on ? Math.min(d, stride(dt)) : 0;
      if (d > .5) { px += dx / d * go; py += dy / d * go } tread(go); watch();
      if (d < 5 && cursor.on) { ring = [...at]; held = [...mouse]; to("bite") }
    } else if (state === "rest") {
      // The string broke: it curls up where it is, watches the cursor, and then has another go.
      lift = -7 * up; if (t > 500) look(mouse[0] > px + SIZE / 2 ? 1 : -1); watch(); if (t > REST) to("chase");
    } else if (state === "bite") {
      // Takes it in its teeth. From here on, pulling the mouse away snaps the string.
      const h = tug(); if (h.far > TUG) return snap();
      el.classList.toggle("bit", t < 220);
      const [, , jaw] = pose(0), k = 1 - Math.exp(-dt / 60); px += (ring[0] - jaw[0]) * k; py += (ring[1] - jaw[1]) * k; cursor.put(ring[0] + h.x, ring[1] + h.y);
      if (t > 350) {
        const f = py + TALL * K, z = seat(), low = floor() - TALL * K; drop = f - 11 - ring[1]; ring[1] = f;
        // It ends left of the box with the cursor trailing on the right, so from the left it goes round under the box first.
        path = [...(px < z[0] - 20 ? [[over()[0] + 30 - SIZE / 2, low]] : []), [z[0], low], z]; to("walk");
      }
    } else if (state === "walk") {
      // Walks to the box around All work. The cursor sinks to the ground, the lead goes tight, and it is dragged along.
      const h = tug(); if (h.far > TUG) return snap();
      const [ax, ay] = path[0], dx = ax - px, dy = ay - py, d = Math.hypot(dx, dy) || 1e-6, go = Math.min(d, stride(dt));
      if (Math.abs(dx) > 14) look(Math.sign(dx));
      px += dx / d * go; py += dy / d * go; tread(go);
      const [mx, my, jaw] = pose(4), f = py + TALL * K, bx = ring[0] - jaw[0], by = ring[1] - f, l = Math.hypot(bx, by), k = l > REACH ? REACH / l : 1;
      ring = [jaw[0] + bx * k, f + by * k]; drop *= Math.exp(-dt / 140); // ring: the spot on the ground under the cursor
      const cx = ring[0] + h.x, cy = ring[1] - 11 - drop + h.y; cursor.put(cx, cy); leash(mx, my, cx, cy, (4 + clamp(REACH - l, 0, 30) * .3) * (1 - h.far / TUG));
      goal.classList.toggle("pen", path.length === 1);
      if (d < (path.length > 1 ? 8 : 1)) { path.shift(); if (!path.length) { from = [cx - h.x, cy - h.y]; span = clamp(Math.hypot(over()[0] - cx, over()[1] - cy) / PACE * 1500, 900, 2200); to("reel") } }
    } else if (state === "reel") {
      // Turns to the box and draws the cursor in, slowly, until it hovers over it.
      const h = tug(); if (h.far > TUG) return snap();
      const g = over(), x = clamp((t - 200) / span, 0, 1), e = sway(x); look(1); [px, py] = seat();
      const [mx, my] = pose(-5 * Math.sin(Math.PI * x)); ring = [mix(from[0], g[0], e), mix(from[1], g[1], e)];
      const c = [ring[0] + h.x * (1 - e), ring[1] + h.y * (1 - e)]; cursor.put(...c, x > .95); leash(mx, my, ...c, 4 * (1 - h.far / TUG));
      if (x === 1) { held = [...mouse]; to("sit") }
    } else if (state === "sit") {
      [px, py] = seat(); cursor.put(...over(), true);
      if (t > HOLD || tug().far > TUG) return leave();
    } else if (state === "off") { if (t > 130) return stop() } // the cloud has covered it
    el.style.cssText = `--w:${SIZE * size}px;visibility:visible;transform:translate(${px}px,${py}px);${right || low ? `clip-path:inset(-60px ${right || -60}px ${low || -60}px -60px)` : ""}`;
    svg.style.transform = `scaleX(${turn})`; top.setAttribute("transform", `translate(0 ${lift}) rotate(${nod} 45 88)`); all.setAttribute("transform", `rotate(${lean} ${MOUTH})`);
  };
  // Waits for three seconds on its page, and for a mouse that is not in the middle of scrolling or clicking.
  let been = 0, last = performance.now();
  const poll = setInterval(() => {
    const now = performance.now(); been = here() ? been + now - last : 0; last = now;
    if (been < AFTER || !cursor.on || document.hidden || now - busy < 700) return;
    const r = box.getBoundingClientRect(); den = { left: r.left - 9, mid: r.top + r.height / 2, bottom: r.bottom - 7 }; // the box around the link, as drawn by .bx in style.css
    clearInterval(poll); to("box"); box.classList.add("pen"); then = now; raf = requestAnimationFrame(frame);
  }, 100);
};

// The treat: a biscuit that slides out of the box around Contact while the mouse is over it, and back in when it leaves.
window.treatIn = box => {
  const el = document.createElement("div"); el.className = "treat"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<svg viewBox="0 0 64 36"><path d="M17 11C16 1 3 1 4 10C4 13 6 15 8 16C8 17 8 19 8 20C6 21 4 23 4 26C3 35 16 35 17 25Q32 22 47 25C48 35 61 35 60 26C60 23 58 21 56 20C56 19 56 17 56 16C58 15 60 13 60 10C61 1 48 1 47 11Q32 14 17 11Z"/></svg>`;
  document.body.append(el);
  const out = on => { const r = box.getBoundingClientRect(); el.style.left = r.left - 9 + "px"; el.style.top = r.top + r.height / 2 + "px"; el.classList.toggle("out", on); box.classList.toggle("offer", on) };
  box.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") out(true) });
  box.addEventListener("pointerleave", () => out(false));
};
}
