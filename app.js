{
const S = window.SITE, P = S.projects, N = P.length;
// Every page with a film: the projects, then any post on All work that has its own slug.
const PG = [...P, ...(S.work || []).filter(w => w.slug).map(w => ({ about: w.caption, ...w }))];
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const two = n => String(n).padStart(2, "0");
const clock = s => `${Math.floor(s / 60)}:${two(Math.floor(s % 60))}`;
const play = v => v.play()?.catch(() => {});
const { chars, roll, wait, inOut } = window.FX;
const root = document.documentElement;
const WAIT = `<div class="hang" aria-hidden="true">${[1, 2].map(k => `<svg viewBox="0 0 2358 499"><use href="#row" fill="${k > 1 ? "url(#instant)" : "#f4f2ee"}"/></svg>`).join("")}</div>`; // the logo develops, like an instant picture, over a film that has to catch up
const GATE = `<div class="rim" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;
const nameOf = p => p.home || p.title; // what the homepage calls a film
let view = "home", homeAt = 0, last = 0, takeoff = null, stopView = () => {};
const REEL = (S.showreel?.films || []).map(s => PG.find(p => p.slug === s)).filter(p => p?.clip);
const reelClip = p => p.reel || p.clip, WIDE = 16 / 9;
let reelNow = null; // the showreel clip on screen, while the showreel is open
let carry = null, arrive = null; // the clip being carried between pages, and how the archive should receive it

const grade = i => { last = i; document.documentElement.style.setProperty("--grade", PG[i].grade) };

// Largest font size at which an element's text fits a width.
const ruler = Object.assign(document.createElement("span"), { className: "any" });
ruler.style.cssText = "display:inline-block;font-size:100px";
const box = document.createElement("div");
box.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden";
box.ariaHidden = "true"; box.append(ruler); document.body.append(box);
const fit = (text, width, max, face = "") => {
  ruler.className = "any " + face; ruler.textContent = text;
  const w = ruler.offsetWidth; ruler.className = "any";
  return Math.min(max, width / w * 98);
};
const inner = () => document.documentElement.clientWidth - 2 * parseFloat(getComputedStyle($("header")).paddingLeft);

// Anything marked .rv waits to animate until it is scrolled into view.
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target) } }), { rootMargin: "0px 0px -8% 0px" });
const reveal = el => $$(".rv", el).forEach(x => { x.classList.remove("in"); seen.observe(x) });

/* ── Home ─────────────────────────────────────────────── */
const brand = $("#brand"), lines = $$(".mark use"), STEP = 167.333;
const mark = $(".mark"), now = $(".now"), track = $(".track"), slate = $$(".slate span"), stage = $(".stage"), gate = $(".stage .gate");
$(".stack").innerHTML = P.map(p => `<a href="#${p.slug}" aria-label="${esc(nameOf(p))}, ${esc(p.type)}"><img src="${esc(p.still)}" alt=""><video muted loop playsinline preload="none" poster="${esc(p.still)}" data-src="${esc(p.clip)}"></video></a>`).join("");
$(".ruler").innerHTML = "<i></i>".repeat(N * 4 - 3);
const frames = $$(".stack a"), ticks = $$(".ruler i");
let step = 1, gateH = 1, shown = -1, sizes = [], queued = false, pos = 0, then = 0;

function measure() {
  if (view !== "home") return;
  if (wall) { $$(".track > b").forEach(b => b.remove()); track.style.height = innerHeight + "px"; return lay() }
  step = innerHeight * .75;
  track.style.height = (N - 1) * step + innerHeight + "px";
  $$(".track > b").forEach(b => b.remove());
  P.forEach((_, i) => { const b = document.createElement("b"); b.style.top = i * step + "px"; track.append(b) });
  gateH = $(".stack").offsetHeight;
  const w = inner();
  sizes = P.map(p => fit(nameOf(p), w, clamp(innerWidth * .062, 34, 92)));
  shown = -1; draw();
}
// The stack trails the scroll slightly, so it has weight. draw() jumps straight there; draw(true) eases.
function draw(ease) {
  queued = false;
  if (view !== "home" || wall || moving && ease === true) return;
  const goal = clamp(scrollY / step, 0, N - 1), now_ = performance.now(), dt = Math.min(60, now_ - then); then = now_;
  pos = ease === true && !still.matches ? pos + (goal - pos) * (1 - Math.exp(-dt / 95)) : goal;
  if (Math.abs(goal - pos) < .0006) pos = goal; else ask();
  const p = pos, i = Math.round(p), off = Math.abs(p - i) * 2;
  const scale = [1, .74, .56, .42], glow = [1, .36, .14, 0], gap = 26;
  const at = (t, a) => { const k = Math.min(2, Math.floor(a)); return t[k] + (t[k + 1] - t[k]) * Math.min(1, a - k) };
  const ys = scale.reduce((r, s, k) => k ? [...r, r[k - 1] + gateH * (scale[k - 1] + s) / 2 + gap] : [0], []);
  frames.forEach((f, k) => {
    const d = k - p, a = Math.abs(d), v = f.lastChild;
    f.style.visibility = a < 3 ? "visible" : "hidden";
    if (a >= 3) { v.pause(); return }
    f.style.transform = `translateY(${Math.sign(d) * at(ys, a)}px) scale(${at(scale, a)})`;
    f.style.opacity = at(glow, a); f.style.zIndex = 9 - Math.round(a);
    if (a < 1.6 && !v.src && !still.matches) v.src = v.dataset.src;
    if (a < .6 && !still.matches) { if (v.paused) play(v) } else if (!v.paused) v.pause();
  });
  if (i !== shown) {
    shown = i; grade(i);
    roll(now, nameOf(P[i])); now.style.fontSize = sizes[i] + "px";
    frames.forEach((f, k) => f.dataset.cur = k === i ? "Open" : "Go");
    // One run of letters: the title first, then along the slate.
    let n = nameOf(P[i]).length;
    [P[i].type, P[i].client || P[i].length, `${two(i + 1)} / ${two(N)}`].forEach((t, k) => { roll(slate[k], t, n); n += t.length });
  }
  const lens = still.matches ? 0 : off;
  now.style.setProperty("--w", 150 - 100 * lens); now.style.opacity = 1 - off * .6;
  // The logo folds into its last line while the white field lifts away.
  gate.style.scale = 1 + .07 * lens;
  const m = clamp(p / .7, 0, 1);
  mark.style.transform = `translateY(${-101 * m}%)`; mark.style.visibility = m < 1 ? "visible" : "hidden";
  lines.forEach((l, k) => l.setAttribute("y", STEP * (6 - (6 - k) * (still.matches ? 1 : 1 - m))));
  brand.style.opacity = m < 1 ? 0 : 1;
  ticks.forEach((t, k) => { const near = clamp(1 - Math.abs(k / 4 - p), 0, 1); t.style.scale = `${.3 + .7 * near} 1`; t.style.opacity = .35 + .65 * near });
}
const goTo = i => scrollTo({ top: clamp(i, 0, N - 1) * step, behavior: still.matches ? "auto" : "smooth" });
function ask() { if (!queued && view === "home") { queued = true; requestAnimationFrame(() => draw(true)) } }
addEventListener("scroll", () => { if (!queued) then = performance.now() - 16; ask() }, { passive: true });
frames.forEach((f, i) => {
  f.addEventListener("click", e => { if (!wall && i !== shown && e.detail) { e.preventDefault(); goTo(i) } else takeoff = { el: f, media: f.lastChild, pic: P[i].still, slug: P[i].slug } });
  f.addEventListener("focus", () => { if (!wall && f.matches(":focus-visible")) scrollTo({ top: i * step }) });
});
addEventListener("keydown", e => {
  if (view !== "home" || wall || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (d) { e.preventDefault(); goTo(shown + d) }
});
/* The other homepage layout: a dark wall with twelve small films spread over it, and the logo in the middle. Point at one and
   it plays in colour while the rest go grey, and its title takes the logo's place. The homepage's own films move between the
   two layouts; four more from All work fill the gaps. */
let wall = false, lit = -1, cooling = 0;
const spot = $(".spot"), ring = $(".ring"), extra = PG.slice(N).filter(p => p.clip && p.still).slice(0, Math.max(0, 12 - N)), hung = [...P, ...extra];
$("svg", spot).innerHTML = [0, 1, 2, 3, 4, 5, 6].map(k => `<use href="#row" y="${STEP * k}"/>`).join("");
$(".stack").insertAdjacentHTML("beforeend", extra.map(p => `<a class="more" data-cur="" href="#${p.slug}" aria-label="${esc(nameOf(p))}, ${esc(p.type)}"><img src="${esc(p.still)}" alt="" loading="lazy"><video muted loop playsinline preload="none" poster="${esc(p.still)}" data-src="${esc(p.clip)}"></video></a>`).join(""));
const tiles = $$(".stack a"), hover = matchMedia("(hover: hover)");
tiles.slice(N).forEach((f, k) => f.addEventListener("click", () => takeoff = { el: f, media: f.lastChild, pic: extra[k].still, slug: extra[k].slug }));
let tileW = 1, crop = 0;
// The part of a tile that shows. The film itself is wider and has its sides cut off.
const cropped = f => { const r = f.getBoundingClientRect(), c = wall ? r.width * crop : 0; return { left: r.left + c, top: r.top, width: r.width - 2 * c, height: r.height, right: r.right - c, bottom: r.bottom } };
const hanging = slug => wall ? tiles[hung.findIndex(p => p.slug === slug)] : null;
function lay() {
  const W = document.documentElement.clientWidth, slim = matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)").matches, pad = parseFloat(getComputedStyle($("header")).paddingLeft);
  const st = $(".stack"), gw = st.offsetWidth, gh = st.offsetHeight, gy = st.offsetTop, top = 62, foot = innerHeight - (slim ? 146 : 48), aside = slim ? 0 : $(".side").offsetWidth + 18;
  const h = Math.min((foot - top) * .152, W * (slim ? .27 : .16) / 1.14), w = Math.min(h * 1.14, gw * h / gh), row = (foot - top - h) / 4;
  const edge = pad + w / 2, near = Math.max(W * .165, edge + aside), mid = W * .3;
  const at = [[edge, 0], [W / 2, 0], [W - edge, 0], [mid, 1], [W - mid, 1], [near, 2], [W - near, 2], [mid, 3], [W - mid, 3], [edge, 4], [W / 2, 4], [W - edge, 4]];
  tileW = w; crop = (1 - w / (gw * h / gh)) / 2;
  tiles.forEach((f, k) => {
    const p = at[k]; f.style.visibility = p ? "visible" : "hidden"; if (!p) return;
    const x = p[0], y = top + h / 2 + p[1] * row;
    f.style.transform = `translate(${x - W / 2}px, ${y - gy}px) scale(${h / gh})`; f.style.clipPath = `inset(0% ${crop * 100}%)`;
    f.style.opacity = 1; f.style.zIndex = 1; f.dataset.cur = ""; f.at = [x - w / 2, y - h / 2, w, h]; f.style.setProperty("--z", [1, .45, .8, .6][k % 4]);
  });
  spot.style.top = top + h / 2 + 2 * row + "px"; spot.style.setProperty("--room", W - 2 * near - w + "px");
  mark.style.transform = "translateY(-101%)"; mark.style.visibility = "hidden"; brand.style.opacity = 1;
  if (shown < 0) shown = homeAt; grade(shown); light(-1);
}
// Every title is a layer of its own: the old one fades where it stands, so it never moves or changes size under the new one
function caption(text) {
  $$("p", spot).forEach(o => { if (!o.matches(".off")) { o.classList.add("off"); setTimeout(() => o.remove(), 220) } });
  if (!text) return;
  const t = document.createElement("p"); t.className = "any"; t.style.fontSize = fit(text, inner(), clamp(innerWidth * .075, 34, 110)) + "px"; t.innerHTML = chars(text, 5); spot.append(t);
}
// Light one film, or none
function light(k) {
  clearTimeout(cooling); if (k === lit && k >= 0) return;
  lit = k; stage.classList.toggle("lit-one", k >= 0);
  tiles.forEach((f, j) => { const v = f.lastChild; f.classList.toggle("on", j === k); if (j === k && !still.matches) { if (!v.src) v.src = v.dataset.src; play(v) } else if (!v.paused && v !== carry) v.pause() });
  if (k < 0) return caption("");
  const p = hung[k], n = nameOf(p), f = tiles[k];
  caption(n);
  if (k < N) { shown = k; grade(k) } else document.documentElement.style.setProperty("--grade", p.grade);
  const post = feed.find(w => w.p === p) || {}; let c = n.length;
  [p.type, p.client || "", post.date || p.length].forEach((s, j) => { roll(slate[j], s, c); c += s.length });
  ["left", "top", "width", "height"].forEach((s, j) => ring.style[s] = f.at[j] + "px"); ring.style.setProperty("--z", f.style.getPropertyValue("--z"));
  $$("i", ring).forEach(c => c.getAnimations().forEach(a => { a.currentTime = 0; a.play() })); // the corners draw again round each film
}
tiles.forEach((f, k) => {
  f.addEventListener("pointerenter", e => { if (wall && !moving && view === "home" && e.pointerType === "mouse") light(k) });
  f.addEventListener("focus", () => { if (wall && !moving && f.matches(":focus-visible")) light(k) });
  for (const ev of ["pointerleave", "blur"]) f.addEventListener(ev, e => { if (wall && view === "home" && e.pointerType !== "touch") { clearTimeout(cooling); cooling = setTimeout(() => light(-1), 450) } });
});
// The wall leans a little away from the mouse, some films more than others
stage.addEventListener("pointermove", e => { if (wall && e.pointerType === "mouse" && !still.matches) { stage.style.setProperty("--mx", (.5 - e.clientX / innerWidth) * 26 + "px"); stage.style.setProperty("--my", (.5 - e.clientY / innerHeight) * 20 + "px") } }, { passive: true });
// Without a mouse, the films take turns
setInterval(() => { if (wall && !moving && view === "home" && !hover.matches && !still.matches && !document.hidden && !root.matches(".go-in, .go-out")) light((lit + 1) % Math.min(12, tiles.length)) }, 3200);
// Switching is one continuous move: the films deal out from behind the main one, or gather back under it, while the white
// field slides away and the logo rides from the top of the page to the middle of the wall. It can be turned round half way.
let moving = null;
const middle = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.min(r.width, r.height * 2358 / 1503) });
function layout(on) {
  if (on === wall) return;
  const at = Math.max(0, shown), half = moving, big = $("svg", mark), small = $("svg", spot), rides = on ? pos < .35 : at === 0, EASE = "cubic-bezier(.7,0,.16,1)", MS = 1050;
  const was = tiles.map(f => { const c = getComputedStyle(f); return { seen: c.visibility === "visible" && +c.opacity > .01, transform: c.transform, clipPath: c.clipPath === "none" ? "inset(0% 0%)" : c.clipPath, opacity: +c.opacity } });
  const field = getComputedStyle(mark).transform, logo = middle((half?.rides || !on ? small : big).getBoundingClientRect());
  if (half) { clearTimeout(half.late); half.runs.forEach(x => x.cancel()) }
  moving = null; light(-1); homeAt = at; wall = on; stage.classList.toggle("wall", on);
  if (!on) tiles.forEach(f => f.style.clipPath = "inset(0% 0%)");
  measure(); scrollTo({ top: on ? 0 : at * step, behavior: "instant" }); if (!on) { shown = -1; draw() }
  const settle = () => { stage.classList.remove("shift", "rides"); if (!wall) tiles.slice(N).forEach(f => { f.style.visibility = "hidden"; f.style.opacity = 0 }) };
  if (still.matches) return settle();
  stage.classList.add("shift"); stage.classList.toggle("rides", rides);
  const runs = [], go = (el, from, to, delay = 0) => { const x = el.animate([from, to], { duration: MS, delay, easing: EASE, fill: "backwards" }); runs.push(x); return x };
  const far = Math.hypot(innerWidth, innerHeight) / 2, rest = middle((on ? small : big).getBoundingClientRect()); // where the logo ends up, measured before anything moves
  tiles.forEach((f, k) => {
    const s = f.style, home = !wall && (k >= N || Math.abs(k - at) >= 3), tuck = { transform: "translate(0px, 0px) scale(.5)", opacity: 1 };
    if (on && s.visibility === "hidden") return;
    const to = home ? { ...tuck, clipPath: was[k].clipPath } : { transform: s.transform, clipPath: s.clipPath, opacity: +s.opacity };
    const from = was[k].seen ? { transform: was[k].transform, clipPath: was[k].clipPath, opacity: was[k].opacity } : { ...tuck, clipPath: to.clipPath };
    const zIndex = k === at ? 20 : home || !was[k].seen ? 10 : 9 - Math.min(7, Math.abs(k - at)), spread = f.at ? Math.hypot(f.at[0] + f.at[2] / 2 - innerWidth / 2, f.at[1] + f.at[3] / 2 - innerHeight / 2) / far : 0;
    // The main film leads, the others follow a touch later the further they go
    const x = go(f, { ...from, zIndex, visibility: "visible" }, { ...to, zIndex, visibility: "visible" }, k === at ? 0 : 40 + 110 * (on ? spread : 1 - spread));
    if (home) x.effect.updateTiming({ fill: "both" }); // stays under the main film until everything has landed
  });
  if (rides || field !== getComputedStyle(mark).transform) go(mark, { transform: field, visibility: "visible" }, { transform: mark.style.transform, visibility: "visible" });
  if (rides) {
    const base = middle(small.getBoundingClientRect()), put = m => `translate(${m.x - base.x}px, ${m.y - base.y}px) scale(${m.w / base.w})`;
    go(small, { transform: put(logo) }, { transform: put(rest) }).effect.updateTiming({ fill: "both" });
  }
  // The title rolls in once the films are nearly home
  if (!on) { now.textContent = ""; slate.forEach(s => s.textContent = "") }
  const mine = moving = { rides, runs, late: on ? 0 : setTimeout(() => { if (moving === mine) { stage.classList.add("near"); shown = -1; draw() } }, MS * .62) };
  stage.classList.remove("near");
  Promise.all(runs.map(x => x.finished)).then(() => {
    if (moving !== mine) return;
    moving = null; settle(); stage.classList.remove("near"); runs.forEach(x => x.cancel());
    if (wall) { const k = tiles.findIndex(f => f.matches(":hover")); if (k >= 0 && hover.matches) light(k) } else { then = performance.now() - 16; ask() }
  }).catch(() => {});
}

/* The two lists on the right: how the homepage is laid out, and the look, which stays on from page to page */
$(".side").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  $$("button", b.parentNode).forEach(x => x.setAttribute("aria-pressed", x === b));
  if (b.dataset.lay) return layout(b.dataset.lay === "wall");
  document.documentElement.dataset.look = b.dataset.look;
  if (!still.matches) $(".stack").animate([{ opacity: 1 }, { opacity: .15 }, { opacity: .9 }, { opacity: .3 }, { opacity: 1 }], { duration: 260, easing: "steps(5)" });
});

/* ── Archive: a curved screen drawn in WebGL behind the list ── */
const rows = $(".rows"), filters = $(".filters");
// Everything made, newest first: that is the All work page. The archive lists the ones that have a type.
const feed = (S.work || []).map(w => { const p = PG.find(x => x.slug === (w.project || w.slug)); return { ...w, p, still: w.still || p?.still, clip: w.clip || p?.clip || "", client: w.client || p?.client || "", grade: w.grade || p?.grade || "#f4f2ee" } });
const listed = feed.filter(w => w.type), all = [...listed, ...feed.filter(w => !w.type)]; // the archive's rows come first, so a row and its film share a number
// A film's row in the archive. One that is not listed there gets its neighbour's.
const rowOf = p => { const k = feed.findIndex(w => w.p === p); return k < 0 ? 0 : Math.max(0, listed.indexOf(feed.slice(k).find(w => w.type) || listed.at(-1))) };
const count = t => t === "All" ? listed.length : listed.filter(w => w.type === t).length;
const used = [...new Set(listed.map(w => w.type))].sort((x, y) => count(y) - count(x)), order = (S.types || []).filter(t => used.includes(t));
const types = ["All", ...order, ...used.filter(t => !order.includes(t))];
const many = t => t === "All" ? t : t.endsWith("y") ? t.slice(0, -1) + "ies" : t + "s"; // Documentary, Documentaries
let kind = "All", pick = 0;
filters.innerHTML = types.map(t => `<button data-t="${esc(t)}" aria-pressed="${t === "All"}"><em></em>${esc(many(t))} <span><i>[</i>${count(t)}<i>]</i></span></button>`).join("");
rows.innerHTML = listed.map((w, i) => `<li><a ${w.p ? `href="#${w.p.slug}"` : `href="${esc(w.link)}" target="_blank" rel="noopener"`} data-i="${i}"><span class="end"><b>[${two(i + 1)}]</b></span><strong class="any">${esc(w.title)}</strong><span>${esc(w.client || w.type)}</span><span class="end"><b>${esc(w.length)}</b></span></a></li>`).join("");
const links = $$("a", rows);

const FRAG = `precision mediump float;
uniform sampler2D tex; uniform vec2 res, mid, half_, vid; uniform float t, cut, bow, arc;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 pic(vec2 q){
  float box = half_.x / half_.y, src = vid.x / vid.y;
  vec2 s = box > src ? vec2(1., src / box) : vec2(box / src, 1.);
  return texture2D(tex, vec2(.5, .5) + q * s * vec2(.5, -.5)).rgb;
}
void main(){
  vec2 q = (gl_FragCoord.xy - mid) / half_;
  q += q * q.yx * q.yx * .1 * arc;
  vec2 e = abs(q); float edge = max(e.x, e.y);
  vec3 c;
  if (edge < 1.) {
    vec3 plain = pic(q);
    q.y = mix(q.y, fract(q.y * .5 + .5 + cut * .6) * 2. - 1., step(.01, cut));
    q.x += (rnd(vec2(floor(gl_FragCoord.y / 3.), t)) - .5) * .12 * cut;
    float sp = .0025 + .006 * dot(q, q) * .5;
    c = vec3(pic(q + vec2(sp, 0.)).r, pic(q).g, pic(q - vec2(sp, 0.)).b);
    c *= 1.08 + .14 * sin(gl_FragCoord.y * 2.1);
    c += (rnd(gl_FragCoord.xy + t) - .5) * (.05 + .5 * cut);
    c *= 1. - .55 * dot(q, q) * .5;
    c *= smoothstep(1., .985, e.x) * smoothstep(1., .975, e.y);
    c = mix(plain, c, bow);
  } else {
    c = pic(clamp(q, -.96, .96)) * .22 * exp(-(edge - 1.) * 9.) * bow;
  }
  gl_FragColor = vec4(c, 1.);
}`;
const tube = (() => {
  const cv = $("#v-archive canvas"), q = FX.quad(cv, FRAG, ["res", "mid", "half_", "vid", "t", "cut", "bow", "arc"]), gl = q?.gl, local = FX.local;
  const vid = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true }), img = new Image();
  let raf = 0, cutAt = 0, U = q?.U, ready = false, bow = 1, grow = null, flat_ = null, onReady = null;
  // Where the finished screen sits, in page pixels, and where it is right now while it grows.
  const full = () => { const w = innerWidth, h = innerHeight, wide = w > h, W = w * (wide ? .86 : .94), H = h * (wide ? .8 : .74); return { left: (w - W) / 2, top: (h - H) / 2, width: W, height: H, bottom: (h + H) / 2 } };
  const now = ms => {
    const b = full(); if (!grow) return b;
    grow.t0 ??= ms; const x = clamp((ms - grow.t0) / 1150, 0, 1), k = inOut(x), a = grow.r, mix = n => a[n] + (b[n] - a[n]) * k;
    bow = k; if (x >= 1) grow = null;
    return { left: mix("left"), top: mix("top"), width: mix("width"), height: mix("height") };
  };
  // While a row is hovered the glass swells and bends, its corners step out and the guide lines bow
  // with it. The whole screen also leans a little towards the mouse.
  const tv = $(".tv"), rim = $(".tv .rim"), wires = $$(".wires path"), calm = matchMedia("(hover: none)").matches ? 1 : .25;
  let lean = 0, leanTo = 0, mx = 0, my = 0, tx = 0, ty = 0, was = 0, arc = 0;
  function pose(ms) {
    const k = still.matches ? 1 : 1 - Math.exp(-Math.min(60, ms - was) / 250); was = ms;
    lean += (leanTo - lean) * k; tx += (mx - tx) * k; ty += (my - ty) * k;
    const b = now(ms), left = flat_ ? 1 - inOut(clamp((ms - flat_.t0) / 480, 0, 1)) : 1; if (flat_) bow = flat_.from * left;
    const s = lean * left, w = b.width * (1 + .07 * s), h = b.height * (1 + .09 * s), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    arc = bow * (calm + (1 - calm) * s);
    const gap = 12 + 8 * s, hw = w / 2 * (1 - .085 * arc) + gap, hh = h / 2 * (1 - .085 * arc) + gap, W = innerWidth, H = innerHeight;
    rim.style.cssText = `left:${cx - hw}px;top:${cy - hh}px;width:${2 * hw}px;height:${2 * hh}px`;
    [-1, 1].forEach((d, n) => {
      const y = cy + d * (h / 2 + gap), y0 = y + (cy + d * hh - y) * (W / hw) ** 2, x = cx + d * (w / 2 + gap), x0 = x + (cx + d * hw - x) * (H / hh) ** 2;
      wires[n].setAttribute("d", `M${cx - W} ${y0}Q${cx} ${2 * y - y0} ${cx + W} ${y0}`);
      wires[n + 2].setAttribute("d", `M${x0} ${cy - H}Q${2 * x - x0} ${cy} ${x0} ${cy + H}`);
    });
    tv.style.transform = Math.abs(tx) + Math.abs(ty) > .002 && !still.matches ? `perspective(1300px) rotateY(${tx * 2.4 * bow}deg) rotateX(${-ty * 2.4 * bow}deg)` : "";
    return { left: cx - w / 2, top: cy - h / 2, width: w, height: h };
  }
  if (q) q.texture();
  function paint(ms) {
    const r = pose(ms);
    const moving = vid.readyState >= 2 && !still.matches, src = moving ? vid : img;
    const w = moving ? vid.videoWidth : img.naturalWidth, h = moving ? vid.videoHeight : img.naturalHeight;
    if (w) {
      const d = Math.min(devicePixelRatio, 1.5), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H) }
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src) }
      catch { flat(); return }
      gl.uniform2f(U.res, W, H); gl.uniform2f(U.mid, (r.left + r.width / 2) * d, H - (r.top + r.height / 2) * d); gl.uniform2f(U.half_, r.width / 2 * d, r.height / 2 * d); gl.uniform2f(U.vid, w, h); gl.uniform1f(U.bow, bow); gl.uniform1f(U.arc, arc);
      gl.uniform1f(U.t, still.matches ? 0 : ms % 1000 / 1000); gl.uniform1f(U.cut, still.matches ? 0 : clamp(1 - (ms - cutAt) / 260, 0, 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3); ready = true; onReady?.(); onReady = null;
    }
    if (!still.matches || !ready) raf = requestAnimationFrame(paint);
  }
  // No WebGL: show the still image instead.
  function flat() { U = null; tv.classList.add("plain"); cv.style.background = `center/cover url("${all[pick].still}")` }
  return {
    async show(p, from) {
      cutAt = from ? -1e6 : performance.now(); flat_ = null;
      if (!U) { flat(); from?.ready(); return }
      ready = false;
      const [a, b] = await Promise.all([local(p.still), still.matches || !p.clip ? "" : local(p.clip)]);
      if (all[pick] !== p || view !== "archive") return;
      img.src = a;
      if (b) {
        vid.src = b;
        if (from) {
          // Pick the clip up at the frame it is already showing.
          await Promise.race([new Promise(r => vid.addEventListener("loadeddata", r, { once: true })), wait(700)]);
          const at = from.at(); if (at) await Promise.race([cue(vid, at % (vid.duration || 1)), wait(400)]);
          if (all[pick] !== p || view !== "archive") return;
        }
        play(vid);
      } else if (vid.src) { vid.removeAttribute("src"); vid.load() }
      if (from) { bow = 0; grow = { r: from.rect() }; onReady = from.ready } else if (!grow) bow = 1;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(paint);
    },
    lean(v) { leanTo = v }, look(x, y) { mx = x; my = y },
    // Straighten the glass before the clip leaves.
    flatten() { grow = null; leanTo = 0; flat_ = { t0: performance.now(), from: bow } },
    get media() { return U && vid.readyState >= 2 ? vid : null },
    rect: full,
    stop() { cancelAnimationFrame(raf); lean = leanTo = mx = my = tx = ty = 0; if (vid !== carry) vid.pause() },
  };
})();
function select(i, force, from) {
  if (i === pick && !force) return;
  pick = i; const w = all[i];
  if (w.p) grade(PG.indexOf(w.p)); else root.style.setProperty("--grade", w.grade);
  tube.show(w, from);
  links.forEach((a, k) => a.classList.toggle("on", k === i));
}
rows.addEventListener("pointerover", e => { const a = e.target.closest("a"); if (a) { select(+a.dataset.i); if (e.pointerType === "mouse") tube.lean(1) } });
rows.addEventListener("focusin", e => { const a = e.target.closest("a"); if (a) select(+a.dataset.i) });
rows.addEventListener("pointerleave", () => tube.lean(0));
$("#v-archive").addEventListener("pointermove", e => { if (e.pointerType === "mouse") tube.look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1) });
// Rows clear of the menu and the filters.
const inView = a => { const r = a.getBoundingClientRect(); return r.top > 84 && r.bottom < innerHeight - 84 };
const bring = (a, smooth) => { if (!inView(a)) { const r = a.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: smooth && !still.matches ? "smooth" : "instant" }) } };
filters.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  kind = b.dataset.t;
  $$("button", filters).forEach(x => x.setAttribute("aria-pressed", x === b));
  // The rest of the list stays in place and dims.
  const on = links.filter((a, i) => !a.classList.toggle("off", kind !== "All" && all[i].type !== kind));
  if (!on.includes(links[pick])) select(links.indexOf(on[0]));
  bring(links[pick], true);
});
// A hovered title widens as far as its column allows, never into the next one.
function sizeRows() {
  const thin = matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)").matches, [lo, hi] = thin ? [62, 84] : [70, 128];
  const one = $("strong", rows), px = parseFloat(getComputedStyle(one).fontSize), room = one.clientWidth - 14;
  links.forEach((a, i) => {
    ruler.textContent = all[i].title;
    const [x, y] = [lo, hi].map(w => { ruler.style.setProperty("--w", w); return ruler.offsetWidth * px / 100 });
    a.style.setProperty("--on", x >= room ? lo : Math.min(hi, lo + (hi - lo) * (room - x) / Math.max(1, y - x)));
  });
  ruler.style.removeProperty("--w");
}
function openArchive() {
  if (pick >= listed.length) pick = rowOf(all[pick].p);
  sizeRows(); addEventListener("resize", sizeRows);
  bring(links[pick]);
  const first = links.findIndex(a => a.getBoundingClientRect().bottom > 0);
  links.forEach((a, k) => a.parentNode.style.setProperty("--i", clamp(k - first, 0, 14)));
  select(pick, true, arrive); arrive = null;
  const done = () => { removeEventListener("resize", sizeRows); tube.stop() };
  // Touch screens have no hover, so the screen changes channel by itself among the rows in view.
  if (!matchMedia("(hover: none)").matches || still.matches) return done;
  const near = () => links.filter(a => !a.classList.contains("off") && inView(a)).map(a => +a.dataset.i);
  const id = setInterval(() => { const on = near(); if (on.length) select(on[(on.indexOf(pick) + 1) % on.length]) }, 4000);
  let late = 0;
  const follow = () => { clearTimeout(late); late = setTimeout(() => { const on = near(); if (on.length && !on.includes(pick)) select(on[on.length >> 1]) }, 160) };
  addEventListener("scroll", follow, { passive: true });
  return () => { clearInterval(id); clearTimeout(late); removeEventListener("scroll", follow); done() };
}

/* ── All work: every post, newest first ───────────────── */
const posts = $(".posts");
const city = s => { const [a, ...more] = s.split("\n"); return a.replace(/, (?!ON$)[A-Z]{2}$/, "") + (more.length ? ` +${more.length}` : "") }; // "Saline, MI" is "Saline" on a tile; Canada keeps its ON, so London isn't taken for England
posts.innerHTML = feed.map((w, i) => `<li class="rv" style="--g:${esc(w.grade)};--c:${i % 3}"><a data-i="${all.indexOf(w)}" ${w.p ? `href="#${w.p.slug}"` : `href="${esc(w.link)}" target="_blank" rel="noopener"`}>
  <div class="pic">${w.still ? `<img src="${esc(w.still)}" alt="" loading="lazy">` : `<b class="any" aria-hidden="true">${esc(w.title)}</b>`}</div>
  <h2 class="any${w.title.length > 18 ? " long" : ""}">${esc(w.title)}</h2><p class="meta"><span>${[w.date, w.type, w.length].filter(Boolean).map(esc).join("<i></i>")}${w.place ? `<b>${esc(city(w.place))}</b>` : ""}</span></p>
  <p class="cap">${esc(w.line || w.caption || w.client || "")}</p><p class="go">${w.p ? "Watch film" : "Watch on Instagram"}</p></a></li>`).join("");
// A tile plays its loop while the cursor is on it.
if (!still.matches) $$("a", posts).forEach(a => {
  const w = all[a.dataset.i], pic = $(".pic", a);
  a.addEventListener("click", () => { if (w.p) takeoff = { el: pic, media: $("video", pic), pic: w.still, slug: w.p.slug } });
  a.addEventListener("pointerenter", e => {
    const src = w.p?.clip || (w.p?.film && `${w.p.film}#t=${w.at || 0}`);
    if (!src || e.pointerType !== "mouse" || $("video", pic)) return;
    const v = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, src });
    pic.append(v); play(v);
  });
  a.addEventListener("pointerleave", () => $("video", pic)?.remove());
});
const tile = slug => $$("a", posts).find(a => all[a.dataset.i].p?.slug === slug);
function openWork() {
  $$("video", posts).forEach(v => v.remove());
  const h = $("#v-work h1"), size = () => h.style.fontSize = fit("All work", inner(), innerWidth * .15) + "px";
  size(); h.innerHTML = ""; roll(h, "All work"); reveal(posts); addEventListener("resize", size);
  return () => { removeEventListener("resize", size); $$("video", posts).forEach(v => { if (v !== carry) v.remove() }) };
}

/* ── Project ──────────────────────────────────────────── */
function embedUrl(p) {
  if (p.youtube) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(p.youtube)}?autoplay=1&rel=0`;
  if (p.vimeo) { const [id, h] = p.vimeo.split("/"); return `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1${h ? "&h=" + encodeURIComponent(h) : ""}` }
}
const outUrl = p => p.youtube ? `https://www.youtube.com/watch?v=${encodeURIComponent(p.youtube)}` : p.vimeo ? `https://vimeo.com/${p.vimeo}` : "";
function openProject(i) {
  const p = PG[i], nx = i < N ? P[(i + 1) % N] : PG[i + 1] || P[0], pv = i < N ? P[(i - 1 + N) % N] : i === N ? P[N - 1] : PG[i - 1], el = $("#v-project"), embed = embedUrl(p), site = p.youtube ? "YouTube" : "Vimeo";
  const post = feed.find(w => w.p === p) || {}, facts = [["Location", post.place], ["Posted", post.date], ...(p.credits || (S.credit ? [S.credit] : []))].filter(f => f[1]);
  grade(i);
  el.innerHTML = `
    <div class="screen${p.shape ? " shaped" : p.film ? " wide" : ""}"${p.shape ? ` style="--ar:${esc(p.shape)}"` : ""}${embed ? "" : ` data-cur="Pause"`}><video muted loop playsinline poster="${esc(p.still)}" src="${esc(p.film || p.clip)}"></video>${embed ? `<button class="playbig" id="film" data-cur="Play"><b>Play film, ${esc(p.length)}</b></button>` : ""}<div class="rails" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${GATE}${WAIT}</div>
    ${embed ? "" : `<div class="bar"><button id="pp" class="pb">Play</button><div class="scrub">${"<i></i>".repeat(innerWidth < 700 ? 50 : 100)}<input id="seek" type="range" min="0" max="1000" value="0" aria-label="Position in film"><span class="tc" aria-hidden="true"></span></div><button id="snd" class="pb"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7.5h3.5L10 3.5v13l-4.500-4H2z"/><path class="w" d="M13 7.200a4 4 0 0 1 0 5.600M15.300 4.800a7.300 7.300 0 0 1 0 10.400"/><path class="x" d="M13.200 7.500l5 5m0-5l-5 5"/></svg><span>Sound off</span></button><button id="fs" class="pb"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.500V3h4.500M12.500 3H17v4.500M17 12.500V17h-4.500M7.500 17H3v-4.500"/></svg><span>Fullscreen</span></button></div>`}
    <h1 class="any ptitle" tabindex="-1" aria-label="${esc(p.title)}"></h1>
    <div class="info rv"><div><p>${[p.type, p.length].filter(Boolean).map(esc).join("<br>")}</p>${p.about ? `<p>${esc(p.about)}</p>` : ""}${embed ? `<p><a class="out bx" href="${esc(outUrl(p))}" target="_blank" rel="noopener">Watch on ${site}</a></p>` : p.watch ? `<p><a class="out bx" href="${esc(p.watch[1])}" target="_blank" rel="noopener">Watch on ${esc(p.watch[0])}</a></p>` : ""}</div>
    <div class="who">${p.client && p.client !== p.title ? `<h2 class="any">${esc(p.client)}</h2>` : ""}${facts.length ? `<dl>${facts.map(([r, n], j) => `<div style="--i:${j}"><dt>${esc(r)}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl>` : ""}</div></div>
    ${p.stills ? `<div class="stills rv">${p.stills.map((s, k) => `<button class="shot" aria-label="Open still ${k + 1} of ${p.stills.length}"><img src="${esc(s)}" alt="Still from ${esc(p.title)}"></button>`).join("")}</div>` : ""}
    <nav class="pair" aria-label="More films">${[[pv, "prev", "Previous"], [nx, "next", "Next"]].map(([q, c, t]) => `<a class="half ${c} rv" href="#${q.slug}"><img src="${esc(q.still)}" alt=""><span>${t} film</span><span class="any" aria-label="${esc(q.title)}">${chars(q.title)}</span></a>`).join("")}${GATE.replace("rim", "rim rv")}</nav>`;
  const v = $("video", el), h = $(".ptitle", el), scr = $(".screen", el);
  const size = () => { h.style.fontSize = fit(p.title, inner(), innerWidth * .15) + "px";
    const w = $(".next", el).clientWidth - 2 * parseFloat(getComputedStyle($("header")).paddingLeft);
    [[pv, ".prev .any"], [nx, ".next .any"]].forEach(([q, s]) => $(s, el).style.fontSize = fit(q.title, w, innerWidth * .06) + "px");
  };
  size(); addEventListener("resize", size); roll(h, p.title);
  [[pv, ".prev"], [nx, ".next"]].forEach(([q, s]) => $(s, el).addEventListener("click", () => takeoff = { el: $(s, el), pic: q.still, slug: q.slug }));
  reveal(el);
  let shut = null; const shots = $$(".shot", el);
  shots.forEach((b, k) => b.addEventListener("click", () => shut = openStill(p, k, shots)));
  if (!still.matches) play(v);
  let onBlock, slow = 0;
  // The developing logo shows only when the film really is behind, not for a blink.
  const hang = on => { clearTimeout(slow); if (on) slow = setTimeout(() => scr.classList.add("behind"), 220); else scr.classList.remove("behind") };
  if (embed) {
    $("#film").addEventListener("click", () => {
      onBlock = e => {
        if (!/^frame-src|^child-src|^default-src/.test(e.effectiveDirective || e.violatedDirective)) return;
        $("iframe", scr)?.remove(); hang(false);
        scr.insertAdjacentHTML("beforeend", `<div class="blocked"><span>${site} can’t play inside this preview.</span><a href="${esc(outUrl(p))}" target="_blank" rel="noopener">Watch on ${site}</a></div>`);
      };
      document.addEventListener("securitypolicyviolation", onBlock, { once: true });
      v.pause(); v.remove(); $("#film").remove(); scr.classList.add("wide");
      const f = Object.assign(document.createElement("iframe"), { title: p.title, allow: "autoplay; fullscreen; picture-in-picture; encrypted-media", referrerPolicy: "strict-origin-when-cross-origin", src: embed });
      hang(true); f.addEventListener("load", () => hang(false), { once: true });
      scr.prepend(f);
    });
  } else {
    for (const ev of ["waiting", "seeking", "loadstart"]) v.addEventListener(ev, () => hang(v.readyState < 3));
    for (const ev of ["playing", "canplay", "seeked", "error"]) v.addEventListener(ev, () => hang(false));
    hang(v.readyState < 3);
    const pp = $("#pp"), snd = $("#snd"), seek = $("#seek"), bars = $$(".scrub i", el);
    const sync = () => scr.dataset.cur = pp.textContent = v.paused ? "Play" : "Pause";
    v.addEventListener("play", sync); v.addEventListener("pause", sync);
    // The ticks swell in a small wave around the playhead, with a running timecode underneath.
    const tc = $(".tc", el), stamp = s => `${two(Math.floor(s / 60))}:${(s % 60).toFixed(3).padStart(6, "0")}`, held = bars.map(() => -1);
    const mark_ = () => {
      if (!v.duration) return;
      const k = v.currentTime / v.duration, x = k * (bars.length - 1); seek.value = k * 1000;
      tc.textContent = `${stamp(v.currentTime)} / ${stamp(v.duration)}`;
      bars.forEach((b, j) => { const n = Math.round(20 * Math.max(0, 1 - Math.abs(j - x) / 3) ** 1.5) / 20; if (n !== held[j]) b.style.setProperty("--n", held[j] = n); b.classList.toggle("on", j <= x) });
    };
    let raf = 0; const run = () => { mark_(); raf = v.paused || !el.contains(v) ? 0 : requestAnimationFrame(run) };
    v.addEventListener("play", () => { if (!raf) run() });
    for (const ev of ["seeked", "loadedmetadata"]) v.addEventListener(ev, mark_);
    v.addEventListener("timeupdate", () => { if (v.duration) seek.setAttribute("aria-valuetext", `${clock(v.currentTime)} of ${clock(v.duration)}`) });
    seek.addEventListener("input", () => { if (v.duration) v.currentTime = seek.value / 1000 * v.duration });
    const toggle = () => v.paused ? play(v) : v.pause();
    pp.addEventListener("click", toggle); v.addEventListener("click", toggle);
    snd.addEventListener("click", () => { v.muted = !v.muted; snd.classList.toggle("on", !v.muted); $("span", snd).textContent = v.muted ? "Sound off" : "Sound on"; if (!v.muted) play(v) });
    $("#fs").addEventListener("click", () => { const r = v.requestFullscreen ? v.requestFullscreen() : v.webkitEnterFullscreen?.(); r?.catch?.(() => {}) });
  }
  return () => { removeEventListener("resize", size); clearTimeout(slow); if (onBlock) document.removeEventListener("securitypolicyviolation", onBlock); if (v !== carry) v.pause(); shut?.(); el.textContent = "" };
}
// A still grows out of its place in the grid; the page behind it blurs. Arrow keys and Escape work too.
function openStill(p, k, shots) {
  const el = document.createElement("div"), out = [$("main"), $("header")], n = shots.length, turn = "cubic-bezier(.87,0,.13,1)";
  el.className = "gallery"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", `Stills from ${p.title}`);
  el.innerHTML = `<p><span>Gallery</span><span class="n"></span></p><img alt=""><div>${n > 1 ? `<button class="bx" data-d="-1">Previous</button>` : ""}<button class="bx" data-d="0">Close</button>${n > 1 ? `<button class="bx" data-d="1">Next</button>` : ""}</div>`;
  const pic = $("img", el), num = $(".n", el), small = () => $("img", shots[k]);
  const box = r => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  const big = () => { const s = small(), ar = s.naturalWidth / s.naturalHeight || 2.39, w = Math.min(innerWidth * .94, (innerHeight - 210) * ar); return { left: (innerWidth - w) / 2, top: (innerHeight - w / ar) / 2, width: w, height: w / ar } };
  const place = () => Object.assign(pic.style, box(big()));
  const set = () => { pic.src = p.stills[k]; pic.alt = small().alt; roll(num, `${k + 1} / ${n}`); shots.forEach((s, j) => s.style.visibility = j === k ? "hidden" : ""); place() };
  let gone = false;
  const drop = () => { gone = true; removeEventListener("resize", place); removeEventListener("keydown", keys, true); el.remove(); out.forEach(x => x.inert = false); shots.forEach(s => s.style.visibility = "") };
  const close = async () => {
    if (gone) return; gone = true;
    const r = small().getBoundingClientRect(), near = r.bottom > 0 && r.top < innerHeight; el.classList.add("bye");
    if (!still.matches) await pic.animate(near ? [box(big()), box(r)] : [{ opacity: 1 }, { opacity: 0 }], { duration: near ? 850 : 350, easing: near ? turn : "ease", fill: "both" }).finished.catch(() => {});
    if (el.isConnected) { drop(); shots[k].focus({ preventScroll: true }) }
  };
  const go = d => {
    if (gone || n < 2) return;
    const old = pic.cloneNode(); pic.before(old); k = (k + d + n) % n; set();
    if (still.matches) return old.remove();
    pic.animate([{ clipPath: d > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { duration: 850, easing: turn }).finished.catch(() => {}).then(() => old.remove());
  };
  const keys = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(d) } else if (e.key === "Escape") { e.preventDefault(); close() } };
  el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) { if (e.target !== pic) close() } else +b.dataset.d ? go(+b.dataset.d) : close() });
  for (const ev of ["wheel", "touchmove"]) el.addEventListener(ev, e => e.preventDefault(), { passive: false });
  addEventListener("resize", place); addEventListener("keydown", keys, true);
  const from = small().getBoundingClientRect();
  document.body.append(el); set(); out.forEach(x => x.inert = true);
  if (!still.matches) pic.animate([box(from), box(big())], { duration: 1150, easing: turn });
  $("[data-d='0']", el).focus({ preventScroll: true });
  return drop;
}

/* ── Contact ──────────────────────────────────────────── */
function openContact() {
  const el = $("#v-contact"), own = S.pictures?.length ? S.pictures : [...new Set(P.flatMap(p => [p.still, ...(p.stills || [])]))];
  // Start with a picture from the film you came from.
  const first = Math.max(0, own.findIndex(s => s.includes(PG[last].slug))), pics = [...own.slice(first), ...own.slice(0, first)];
  const SPEED = [21, 26, 18, 24, 20, 27]; // seconds each column of the bottom panel takes to come round
  const page = `
    <div class="upper"><p class="where">${esc(S.location)}</p>${REEL.length ? `<button class="bx" id="reel">Showreel, ${esc(S.showreel.length)}</button>` : ""}</div>
    <div class="hello"><h1 class="any serif" tabindex="-1" aria-label="${esc(S.headline)}"></h1>
      <div class="ways">${S.links.filter(l => l[2]).map(([n, h, u]) => `<a class="bx" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${esc(n)}, ${esc(h)}">${esc(n)}</a>`).join("")}
      ${S.email ? `<a class="bx" href="mailto:${esc(S.email)}">Email</a>` : `<p>Add your email in content.js</p>`}</div></div>
    <div class="reel"><ul tabindex="0" aria-label="Pictures">${pics.map(s => `<li><img src="${esc(s)}" alt=""></li>`).join("")}</ul>
      <div class="low"><div class="num"><button class="bx" id="prev" aria-label="Previous picture">Prev<i>ious</i></button><span id="count">1 / ${pics.length}</span><button class="bx" id="nxt" aria-label="Next picture">Next</button></div>
        ${S.email ? `<div class="mail"><button class="bx" id="copy">Copy email</button><small>${esc(S.email).replace("@", "<wbr>@")}</small></div>` : ""}</div></div>
    <div class="band" aria-hidden="true"><div class="deck">${SPEED.map(() => `<div class="col"><div class="run">${`<svg viewBox="0 0 2358 1503"><use href="#logo"/></svg>`.repeat(6)}</div></div>`).join("")}</div></div>
    <div class="lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`;
  // With a mouse, a window of showreel footage follows the cursor over the whole page. Text inside it turns white:
  // that is a white copy of the page, laid out the same way and clipped to the window.
  const chased = REEL.length && !still.matches && matchMedia("(hover: hover) and (pointer: fine)").matches;
  const plain = s => s.replace(/ id="/g, ' data-i="');
  el.innerHTML = page + (chased ? `<div class="follow" aria-hidden="true">${"<canvas></canvas>".repeat(4)}<div class="hole"><span>View showreel</span></div></div><div class="lit" aria-hidden="true" inert>${plain(page)}</div><div class="lit top" aria-hidden="true" inert>${plain($("header").innerHTML)}</div>` : "");
  const lit = $(".lit", el), litTop = $(".lit.top", el), over = lit && $("h1", lit);
  const ul = $("ul", el), h = $("h1", el), at = () => Math.round(ul.scrollLeft / ul.clientWidth);
  const size = () => {
    const w = h.clientWidth, words = S.headline.split(" ");
    // Break onto two lines only where one line would be small.
    const cut = Math.ceil(words.length / 2), lines = words.length < 3 || fit(S.headline, w, 400, "serif") > 54 ? [S.headline] : [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
    if (h.firstChild) h.classList.add("set"); // letters only roll in once
    let n = 14; h.innerHTML = lines.map(t => { const c = chars(t, n); n += t.length; return c }).join("<br>");
    h.style.fontSize = Math.min(...lines.map(t => fit(t, w, Math.max(90, innerHeight * .24), "serif"))) * .99 + "px";
    if (over) { over.className = h.className; over.innerHTML = h.innerHTML; over.style.fontSize = h.style.fontSize }
  };
  size(); addEventListener("resize", size);
  // The next picture spins up from below and lands on the last one.
  const move = d => {
    const w = at(), k = (w + d + pics.length) % pics.length;
    ul.style.background = `center/cover url("${pics[w]}")`; ul.scrollTo({ left: k * ul.clientWidth, behavior: "instant" });
    if (!still.matches) $$("img", ul)[k].animate([{ transform: `translate(${60 * d}%, 190%) rotate(${55 * d}deg) scale(1.5)` }, { transform: "none" }], { duration: 1200, easing: "cubic-bezier(.16,1,.3,1)" });
  };
  $("#prev").addEventListener("click", () => move(-1)); $("#nxt").addEventListener("click", () => move(1));
  ul.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); move(d) } });
  let told = 0; ul.addEventListener("scroll", () => { if (at() !== told) { told = at(); for (const c of $$("#count, [data-i=count]", el)) roll(c, `${told + 1} / ${pics.length}`) } }, { passive: true });
  // The pictures turn over by themselves, and hold still while the mouse or keyboard is on them.
  const auto = still.matches ? 0 : setInterval(() => { if (!document.hidden && !reelNow && !root.classList.contains("go-out") && !$(".reel", el).matches(":hover, :focus-within")) move(1) }, 5000);
  $("#copy")?.addEventListener("click", e => { const say = t => $$("#copy, [data-i=copy]", el).forEach(b => b.textContent = t); navigator.clipboard.writeText(S.email).then(() => say("Copied"), () => say("Select it below")) });
  let shutReel = null, wake = () => {}, rest = () => {}, spot = () => null;
  const film = REEL.length ? reelVideo() : null, band = $(".band", el), evs = new AbortController(), sig = { signal: evs.signal };
  if (film) { film.k = 0; film.loop = true }
  // The bottom panel: columns of the logo, rolling up and down in turn. The one under the mouse eases into reverse
  // and stretches. The white copy of each column is kept on exactly the same frame.
  const decks = $$(".deck", el), cols = $$(".col", decks[0]).map((c, k) => ({ all: decks.map(d => $$(".col", d)[k]), rate: 1, to: 1 }));
  let turning = 0;
  const turn = () => {
    turning = 0;
    for (const r of cols) if (r.rate !== r.to) { r.rate += (r.to - r.rate) * .09; if (Math.abs(r.to - r.rate) < .01) r.rate = r.to; else turning = 1; r.runs.forEach(x => x.playbackRate = r.rate) }
    if (turning) turning = requestAnimationFrame(turn);
  };
  cols.forEach((r, k) => {
    r.runs = still.matches ? [] : r.all.map(e => { const x = e.firstChild.animate([{ transform: "translateY(0)" }, { transform: "translateY(-50%)" }], { direction: k % 2 ? "reverse" : "normal", duration: SPEED[k] * 1000, iterations: Infinity }); x.currentTime = SPEED[k] * 1000 * (500 + k * .37 % 1); return x });
    const hot = on => () => { r.all.forEach(e => e.classList.toggle("hot", on)); r.to = on ? -1 : 1; if (!turning && !still.matches) turn() };
    r.all[0].addEventListener("mouseenter", hot(true)); r.all[0].addEventListener("mouseleave", hot(false));
  });
  const open = e => {
    if (shutReel) return;
    const b = band.getBoundingClientRect(), w = clamp(innerWidth * .225, 220, 420), k = w / WIDE;
    // Opens out of the footage under the mouse, or out of the band, and closes back into it.
    const mid = () => b.bottom > 20 && b.top < innerHeight - 20 ? { left: b.left + (b.width - w) / 2, top: b.top + (b.height - k) / 2, width: w, height: k } : null;
    const from = e.detail && spot() || mid() || $("#reel").getBoundingClientRect(), byKey = !e.detail;
    rest(); if (!film.src) film.src = reelClip(REEL[0]);
    shutReel = openReel(film, from, byKey, () => !byKey && spot() || mid(), () => { shutReel = null; if (chased) { $(".hole", el).prepend(film); wake() } });
  };
  if (film) { $("#reel").addEventListener("click", open); band.addEventListener("click", open); band.style.cursor = "pointer" }
  if (chased) {
    const layer = $(".follow", el), hole = $(".hole", el), echoes = $$("canvas", layer), all = [...echoes, hole], lag = [468, 384, 342, 295, 269];
    let mx = 0, my = 0, near = false, raf = 0, then = 0, inked = 0, wide = 0, open_ = 0, clear = true, back = 0, ways = all.map(() => null);
    const born = performance.now(), lean = v => clamp(v, -28, 28);
    hole.prepend(film); film.src = reelClip(REEL[0]);
    spot = () => { const w = clamp(innerWidth * .225, 220, 420), [x, y] = ways[4] || [mx, my]; return near ? { left: x - w / 2, top: y - w / WIDE / 2, width: w, height: w / WIDE } : null };
    const frame = now => {
      const dt = Math.min(60, now - then), w = clamp(innerWidth * .225, 220, 420), t = w / WIDE, goal = near && !clear && now - born > 500 ? 1 : 0; then = now;
      open_ += (goal - open_) * (1 - Math.exp(-dt / (goal ? 210 : 75))); if (Math.abs(goal - open_) < .004) open_ = goal;
      const on = open_ > 0; if (on !== el.classList.contains("on")) { el.classList.toggle("on", on); on ? play(film) : film.pause() }
      // Each copy behind the window is a little slower than the one in front, and all of them shear with their speed.
      let ax = 0, ay = 0;
      all.forEach((e, k) => {
        const s = ways[k] ??= [mx, my], f = 1 - Math.exp(-dt / lag[k]), dx = mx - s[0], dy = my - s[1], v = 16.67 / lag[k] * 750;
        s[0] += dx * f; s[1] += dy * f; ax = lean(dx * v / innerWidth); ay = lean(dy * v / innerHeight);
        if (on) { e.style.transform = `translate(${s[0] - w / 2}px, ${s[1] - t / 2}px) skew(${ax}deg, ${ay}deg)`; e.style.clipPath = `inset(${50 - 50 * open_}%)` }
      });
      if (on) {
        // The faint copies hold slightly older frames.
        if (now - inked > 85 && film.readyState >= 2) {
          inked = now;
          echoes.forEach((c, k) => { if (c.width !== 320) { c.width = 320; c.height = 180 } c.getContext("2d").drawImage(k < 3 && echoes[k + 1].width === 320 ? echoes[k + 1] : film, 0, 0, 320, 180) });
        }
        const [x, y] = ways[4], hw = w / 2 * open_, hh = t / 2 * open_, sx = Math.tan(ax * Math.PI / 180), sy = Math.tan(ay * Math.PI / 180);
        for (const c of [lit, litTop]) { const r = c.getBoundingClientRect(); c.style.clipPath = `polygon(${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => `${x - r.left + i * hw + sx * j * hh}px ${y - r.top + j * hh + sy * i * hw}px`).join()})` }
      }
      raf = near || on ? requestAnimationFrame(frame) : 0;
    };
    const run = () => { if (!raf && !shutReel) { then = performance.now() - 16; raf = requestAnimationFrame(frame) } };
    wake = () => { if (!near) return; clear = false; open_ = 1; ways = all.map(() => [mx, my]); run() };
    rest = () => { cancelAnimationFrame(raf); raf = 0; open_ = 0; el.classList.remove("on"); ways = all.map(() => null); if (film.parentNode === hole) film.pause() };
    // Over anything you can press, and along the menu, the footage closes so the button is clear. It opens again just after.
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY; near = true;
      if (my <= 48 || e.target.closest?.("a, button, .mail")) { clearTimeout(back); back = 0; clear = true }
      else if (clear && !back) back = setTimeout(() => { back = 0; clear = false }, 200);
      run();
    }, { passive: true, ...sig });
    root.addEventListener("pointerleave", () => { near = false }, sig);
    // Corner brackets show on the white copy too.
    const twins = [...$$("header .bx").filter(b => !b.closest(".lit")).map((b, k) => [b, $$(".bx", litTop)[k]]), ...$$(".bx", el).filter(b => !b.closest(".lit")).map((b, k) => [b, $$(".bx", lit)[k]])];
    twins.forEach(([b, t]) => { b.addEventListener("pointerenter", () => t.classList.add("hot"), sig); b.addEventListener("pointerleave", () => t.classList.remove("hot"), sig) });
    el.addEventListener("click", e => { if (e.pointerType === "mouse" && !e.target.closest("a, button, .mail, .band, .showreel") && el.classList.contains("on") && !String(getSelection())) open(e) }, sig);
  }
  return () => { evs.abort(); shutReel?.(); rest(); cancelAnimationFrame(turning); clearInterval(auto); removeEventListener("resize", size); el.textContent = "" };
}


/* ── Showreel ─────────────────────────────────────────── */
// Runs the films' short clips one after another. Two players take turns, so the next clip is loaded before its cut.
const reelVideo = () => Object.assign(document.createElement("video"), { muted: true, playsInline: true, preload: "auto" });
function openReel(film, from, byKey, home, done) {
  const el = document.createElement("div"), out = [$("main"), $("header")], n = REEL.length, turn = "cubic-bezier(.87,0,.13,1)";
  el.className = "showreel"; el.tabIndex = -1; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Showreel");
  el.innerHTML = `<p><span>Showreel</span><span class="n"></span></p><div class="frame" data-cur="Pause"></div>
    <a class="any" href="#"></a><div class="cuts">${REEL.map(p => `<button aria-label="${esc(p.title)}"><i></i></button>`).join("")}</div>
    <div class="ctl"><button class="bx" id="hold">Pause</button><button class="bx" id="shut">Close</button></div>`;
  const frame = $(".frame", el), name = $("a", el), num = $(".n", el), hold = $("#hold", el), cuts = $$(".cuts button", el), vs = [film, reelVideo()];
  let k = 0, want = 0, on = 0, gone = false, raf = 0;
  const box = r => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  const big = () => { const low = innerHeight <= 480, w = Math.min(innerWidth, (innerHeight - (low ? 0 : innerWidth > 1000 ? 190 : 260)) * WIDE), h = w / WIDE; return { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2 - (low || innerWidth > 1000 ? 0 : 40), width: w, height: h } };
  // A long title shrinks before it reaches the buttons, or the edge of a phone.
  const trim = () => {
    name.style.fontSize = ""; const base = parseFloat(getComputedStyle(name).fontSize);
    name.style.fontSize = fit(REEL[k].title, innerWidth > 1000 ? inner() / 2 - $(".ctl", el).offsetWidth / 2 - 28 : inner(), base) + "px";
  };
  const place = () => { Object.assign(frame.style, box(big())); if (el.isConnected) trim() };
  const load = (v, j) => { if (v.k !== j) { v.k = j; v.src = reelClip(REEL[j]) } };
  const label = () => {
    const p = REEL[k]; if (el.isConnected) trim(); roll(name, p.title); name.setAttribute("aria-label", `${p.title}, see the film`); name.hash = p.slug; roll(num, `${k + 1} / ${n}`);
    cuts.forEach((c, j) => { c.firstChild.style.scale = j < k ? "1 1" : "0 1"; c.toggleAttribute("aria-current", j === k) });
  };
  const sync = () => { const t = vs[on].paused ? "Play" : "Pause"; if (hold.textContent !== t) hold.textContent = frame.dataset.cur = t };
  const go = j => {
    if (gone) return;
    if (j >= n) return close();
    const v = vs[1 - on]; want = j = Math.max(0, j); load(v, j); if (v.currentTime) v.currentTime = 0;
    const cut = () => {
      if (v.readyState < 2 || gone || want !== j || v.k !== j || k === j && vs[on] === v) return;
      const old = vs[on]; on = 1 - on; k = j; v.classList.add("on"); old.classList.remove("on"); old.pause(); play(v); label();
      if (k + 1 < n) load(old, k + 1);
    };
    cut(); for (const ev of ["loadeddata", "seeked", "canplay"]) v.addEventListener(ev, cut, { once: true, ...sig });
  };
  const flip = () => { vs[on].paused ? play(vs[on]) : vs[on].pause() };
  const tick = () => { const v = vs[on]; if (v.duration) cuts[k].firstChild.style.scale = `${v.currentTime / v.duration} 1`; raf = requestAnimationFrame(tick) };
  const drop = () => {
    if (!el.isConnected) return;
    gone = true; reelNow = null; clearTimeout(hush); cancelAnimationFrame(raf); removeEventListener("resize", place); removeEventListener("keydown", keys, true); evs.abort();
    vs.forEach(v => { v.pause(); v.classList.remove("on") }); el.remove(); out.forEach(x => x.inert = false); root.classList.remove("in-reel"); load(film, 0); film.loop = true; done();
  };
  const close = async () => {
    if (gone) return; gone = true; el.classList.add("bye");
    const to = home();
    if (!still.matches) await frame.animate(to ? [box(big()), box(to)] : [{ opacity: 1 }, { opacity: 0 }], { duration: to ? 850 : 350, easing: to ? turn : "ease", fill: "both" }).finished.catch(() => {});
    if (el.isConnected) { drop(); (byKey ? $("#reel") : $("h1", $("#v-contact")))?.focus({ preventScroll: true }); dispatchEvent(new Event("view")) }
  };
  const keys = e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); if (want + d < n) go(want + d) } else if (e.key === "Escape") { e.preventDefault(); close() }
    else if (e.key === " " && document.activeElement === el) { e.preventDefault(); flip() }
    else if (e.key === "Tab") { // keep the keyboard inside
      const all = $$("a, button", el).filter(x => x.getClientRects().length), i = all.indexOf(document.activeElement), last = all.length - 1;
      if (i < 0 || (e.shiftKey ? i === 0 : i === last)) { e.preventDefault(); all[e.shiftKey ? last : 0].focus() }
    }
  };
  const evs = new AbortController(), sig = { signal: evs.signal };
  vs.forEach(v => {
    v.addEventListener("play", sync, sig); v.addEventListener("pause", () => { if (!v.ended) sync() }, sig);
    v.addEventListener("ended", () => { if (v === vs[on]) go(k + 1) }, sig);
    v.addEventListener("error", () => { if (v.k === want && want !== k) go(want + 1) }, sig); // skip a clip that will not load
  });
  frame.addEventListener("click", flip); hold.addEventListener("click", flip); $("#shut", el).addEventListener("click", close);
  cuts.forEach((c, j) => c.addEventListener("click", () => go(j)));
  for (const ev of ["wheel", "touchmove"]) el.addEventListener(ev, e => e.preventDefault(), { passive: false });
  // The controls fade while the mouse rests, and come back when it moves.
  let hush = 0;
  const doze = ms => { clearTimeout(hush); hush = setTimeout(() => el.classList.toggle("idle", !$("a:hover, button:hover, :focus-visible", el)), ms) };
  el.addEventListener("pointermove", e => { el.classList.remove("idle"); if (e.pointerType === "mouse") doze(1800) }); el.addEventListener("focusin", () => el.classList.remove("idle"));
  if (matchMedia("(hover: hover)").matches && !byKey) doze(4200);
  addEventListener("resize", place); addEventListener("keydown", keys, true);
  film.loop = false; film.k = 0; film.classList.add("on"); frame.append(...vs); document.body.append(el); place();
  if (film.readyState) film.currentTime = 0; play(film); if (n > 1) load(vs[1], 1);
  out.forEach(x => x.inert = true); label(); tick();
  // Leaving for a film's page carries the clip along.
  reelNow = () => { root.classList.add("in-reel"); return { el: frame, media: vs[on], pic: REEL[k].still, slug: REEL[k].slug } };
  if (!still.matches) frame.animate([box(from), box(big())], { duration: 1150, easing: turn });
  const over = () => dispatchEvent(new Event("view")); // the cursor looks again at what is under it
  over(); setTimeout(over, 1200);
  (byKey ? hold : el).focus({ preventScroll: true });
  return drop;
}

/* ── Routing ──────────────────────────────────────────── */
let workFrom = "";
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const route = () => {
  const key = location.hash.slice(1), i = PG.findIndex(p => p.slug === key);
  return { key, i, next: i >= 0 ? "project" : ["work", "archive", "contact"].includes(key) ? key : "home" };
};
// The archive holds more than the homepage does: fall back to the last film seen there.
const homeFor = () => { const k = P.indexOf(all[pick].p); return k < 0 ? homeAt : k };
function show(first) {
  const { key, i, next } = route(), from = view;
  if (from === "home" && !first) pick = rowOf(P[homeAt = shown]);
  if (from === "archive") homeAt = homeFor();
  if (next === "project" && from !== "project") workFrom = from;
  const back = next === "work" && from === "project" && workFrom === "work" ? PG[last].slug : "";
  stopView(); stopView = () => {};
  tiles.forEach(f => { if (f.lastChild !== carry) f.lastChild.pause() }); if (from === "home") lit = -1; brand.style.opacity = 1;
  view = document.body.dataset.view = next;
  for (const v of ["home", "work", "archive", "project", "contact"]) $("#v-" + v).hidden = v !== next;
  root.classList.toggle("snap", next === "home");
  $$("header a").forEach(a => a.hash === "#" + next ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = next === "home" ? S.name : `${i >= 0 ? PG[i].title : key === "work" ? "All work" : key[0].toUpperCase() + key.slice(1)}, ${S.name}`;
  if (i >= 0) { pick = rowOf(PG[i]); if (i < N) homeAt = i }
  scrollTo({ top: 0, behavior: "instant" });
  if (next === "home") {
    frames.forEach((f, k) => f.style.setProperty("--n", Math.abs(k - homeAt)));
    if (wall) shown = homeAt; measure(); if (homeAt > 0 && !first && !wall) scrollTo({ top: homeAt * step, behavior: "instant" }); draw();
  }
  if (next === "work") stopView = openWork();
  if (next === "archive") stopView = openArchive();
  if (next === "project") stopView = openProject(i);
  if (next === "contact") stopView = openContact();
  // Coming back from a film opened here returns to its tile.
  const t = back && tile(back); if (t) scrollTo({ top: t.getBoundingClientRect().top - innerHeight * .3, behavior: "instant" });
  if (!first) $(`#v-${next} h1`).focus({ preventScroll: true });
  dispatchEvent(new Event("view"));
}
// Line a clip up with the frame already on screen, so nothing jumps.
const cue = (v, at) => new Promise(done => {
  if (!v || v.readyState < 1) return done();
  v.addEventListener("seeked", () => done(), { once: true }); v.currentTime = at;
});

/* Between pages the clip on screen stays on screen. Everything around it leaves,
   it travels to its place on the next page, and that page builds around it. */
const onScreen = r => r.width > 40 && r.bottom > 70 && r.top < innerHeight - 50;
function lift(tap, next) {
  let s = tap;
  if (!s && view === "home") s = { el: frames[shown], media: frames[shown].lastChild, pic: P[shown].still, slug: P[shown].slug };
  if (!s && view === "project") s = { el: $(".screen"), media: $(".screen video"), pic: PG[last].still, slug: PG[last].slug };
  if (!s && view === "archive") s = { el: $(".tv"), pic: all[pick].still, slug: all[pick].p?.slug || "" };
  if (!s && reelNow) s = reelNow();
  if (!s && view === "contact") { const ul = $(".reel ul"), im = $$("img", ul)[Math.round(ul.scrollLeft / ul.clientWidth)]; s = { el: ul, pic: im?.getAttribute("src"), slug: "" } }
  if (!s && view === "work") {
    // Leave with the film nearest the middle of the window, and carry on from there.
    const mid = a => { const r = $(".pic", a).getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight * .45) + Math.abs(r.left + r.width / 2 - innerWidth / 2) * .2 };
    const a = $$("a", posts).filter(a => (next === "archive" ? all[a.dataset.i].type : P.includes(all[a.dataset.i].p)) && onScreen($(".pic", a).getBoundingClientRect())).sort((x, y) => mid(x) - mid(y))[0];
    if (a) { const w = all[a.dataset.i]; pick = +a.dataset.i; homeAt = homeFor(); s = { el: $(".pic", a), media: $("video", a), pic: w.still, slug: w.p?.slug || "" } }
  }
  if (!s) return null;
  if (view === "archive") Object.assign(s, { el: $(".tv"), media: tube.media, rect: tube.rect() });
  s.rect ||= view === "home" ? cropped(s.el) : s.el.getBoundingClientRect();
  return onScreen(s.rect) ? s : null;
}
function landing(next, slug) {
  const hangs = next === "home" && hanging(slug);
  if (hangs) return { el: hangs, video: hangs.lastChild, slug, rect: () => cropped(hangs) };
  if (next === "home") return { el: frames[homeAt], video: frames[homeAt].lastChild, still: P[homeAt].still, slug: P[homeAt].slug, rect: () => cropped(wall ? frames[homeAt] : $(".stack")) };
  const el = next === "project" ? $(".screen") : next === "contact" ? $(".reel ul") : next === "work" && slug ? $(".pic", tile(slug) || undefined) : null;
  if (!el || next === "work" && !tile(slug)) return null;
  const rect = () => el.getBoundingClientRect();
  return onScreen(rect()) ? { el, rect, slug, video: next === "project" ? $("video", el) : null } : null;
}
const OUT = 580;
let trip = 0, settle = () => {};
async function travel() {
  const tap = takeoff, { next, i } = route(); takeoff = null;
  settle();
  if (still.matches || next === view && next !== "project") return show();
  const id = ++trip, from = view, src = lift(tap, next), bent = from === "archive";
  const media = src?.media?.readyState >= 2 ? src.media : null, slug = i >= 0 ? PG[i].slug : src?.slug;
  const dest = i >= 0 ? PG[i] : next === "home" ? hanging(src?.slug) ? hung.find(p => p.slug === src.slug) : P[from === "archive" ? homeFor() : homeAt] : null;
  const over = dest && src && src.slug !== dest.slug ? dest.still : "";
  const g = src && FX.ghost({ rect: src.rect, media, pic: src.pic, over, hide: bent, lines: next === "project" ? "draw" : from === "project" && !tap ? "on" : "" });
  const lost = () => id !== trip, unmark = () => $$(".landed").forEach(e => e.classList.remove("landed"));
  settle = () => {
    trip++; g?.kill(); $$(".carried").forEach(e => e.classList.remove("carried"));
    if (carry) { carry.pause(); carry = null } arrive = null;
    root.classList.remove("go-out", "go-in", "flying"); unmark(); settle = () => {};
  };
  if (media) { carry = media; media.muted = true }
  if (bent) tube.flatten(); else src?.el.classList.add("carried");
  root.classList.add("go-out");
  if (g && next === "project" && !bent) g.press(.9, OUT);
  await wait(OUT); if (lost()) return;
  if (g && bent) { g.show(); src.el.classList.add("carried") }

  root.classList.remove("go-out"); root.classList.add("go-in"); if (g) root.classList.add("flying");
  let got; const ready = new Promise(r => got = r);
  if (next === "archive") {
    const mid = { left: innerWidth * .38, top: innerHeight * .42, width: innerWidth * .24, height: innerWidth * .1 };
    arrive = { rect: () => g?.rect || mid, at: () => carry && all[pick].clip && carry.currentSrc.endsWith(all[pick].clip) ? carry.currentTime : 0, ready: got };
  }
  show();
  $$(".carried").forEach(e => e.classList.remove("carried"));
  if (carry) play(carry); // leaving the page paused it
  if (next === "archive") {
    await Promise.race([ready, wait(1600)]); if (lost()) return;
    g?.land();
  } else if (g) {
    const to = landing(next, slug);
    if (to) {
      to.el.classList.add("carried");
      await g.go(to.rect, 1000); if (lost()) return;
      const same = carry && to.video && to.slug === src.slug && to.video.currentSrc === carry.currentSrc;
      if (same) { await Promise.race([cue(to.video, carry.currentTime), wait(400)]); if (lost()) return }
      if (next === "home") to.el.classList.add("landed"); // already in place, so it must not rise again
      to.el.classList.remove("carried"); g.land(next === "project");
    } else g.fade();
  }
  root.classList.remove("flying");
  if (carry) { const c = carry; carry = null; if (!(view === "home" && frames[homeAt].lastChild === c)) c.pause() }
  await wait(1700); if (!lost()) { root.classList.remove("go-in"); unmark(); settle = () => {} }
}
addEventListener("hashchange", travel);
let tall = innerHeight, broad = innerWidth;
addEventListener("resize", () => {
  // Phones resize as the address bar hides; only re-measure for real changes.
  if (innerWidth === broad && Math.abs(innerHeight - tall) < 120) return;
  const i = shown; tall = innerHeight; broad = innerWidth; measure();
  if (view === "home" && i > 0 && !wall) scrollTo({ top: i * step, behavior: "instant" });
});
// The dog in the menu (dog.js): on the homepage it leads to All work, and on All work it leads to Archive
const LEADS = { home: "work", work: "archive" };
const dog = () => { if (!window.dogIn || !window.FX.cursor) return; window.treatIn($('header a[href="#contact"]')); for (const [page, to] of Object.entries(LEADS)) window.dogIn(window.FX.cursor, { box: $('header a[href="#contact"]'), goal: $(`header a[href="#${to}"]`), here: () => view === page && !root.matches(".go-in, .go-out") }) };
show(true);
if (view !== "home") dog();
if (view === "home") {
  const begin = FX.opening({ stills: S.opening?.length ? S.opening : P.map(p => p.still), still: P[0].still, extra: [P[0].clip], left: "Film portfolio", right: S.links[0]?.[1] || S.name, target: () => $(".stack").getBoundingClientRect(), land: () => cue(frames[0].lastChild, 0) })
  begin.then(() => { dog(); if (view === "home") { shown = -1; $$(".slate span, .now").forEach(e => e.textContent = ""); draw() } });
}
document.documentElement.classList.remove("boot");
Promise.allSettled(['800 20px Anybody', '400 20px "Sorts Mill Goudy"'].map(f => document.fonts?.load(f))).then(() => { if (view === "home") measure(); else dispatchEvent(new Event("resize")) }).catch(() => {});
}
