// small stage engine: pictures at the back, paper figures in front, one script per scene
const W = 1600, H = 900;
const cv = document.getElementById('stage'), cx = cv.getContext('2d');
const SPEED = +(new URLSearchParams(location.search).get('speed') || 1);
const IMG = {}, FONT = '"Futura","Jost","Century Gothic","Avenir Next","Trebuchet MS",sans-serif';
const INK = '#3a1a16', CREAM = '#f7edd8', OX = '#8e2a22';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, rnd = (a, b) => a + Math.random() * (b - a);

const G = { t: 0, run: 0, tweens: [], waits: [], pend: null, other: null, hold: null, ptr: { x: -99, y: -99, down: false } };
let ST;                                            // everything visible in the current scene
function reset() { ST = { bg: null, bg2: null, bgMix: 0, ac: [], under: [], over: [], top: [], cap: null, bub: [], card: null, dark: 0, darkCol: '#1a0f12', snow: 0, flakes: [], drunk: 0, lids: 0, zoom: [1, 800, 450], bgBlur: 0, tint: null }; G.tweens = []; G.waits = []; G.pend = null; G.other = null; G.hold = null; }
reset();

/* ---------- time ---------- */
class Stop extends Error {}
const guard = run => { if (run !== G.run) throw new Stop(); };
function wait(s) { const run = G.run; return new Promise((ok, no) => G.waits.push({ at: G.t + s, ok: () => run === G.run ? ok() : no(new Stop()) })); }
function tween(o, to, d, e = ease) { const from = {}; for (const k in to) from[k] = o[k]; const run = G.run; G.tweens = G.tweens.filter(w => !(w.o === o && Object.keys(to).some(k => k in w.to))); return new Promise((ok, no) => G.tweens.push({ o, from, to, t0: G.t, d, e, ok: () => run === G.run ? ok() : no(new Stop()) })); }

/* ---------- tapping ---------- */
// area: [x,y,w,h]; the ring shows where, after a short while
function tap(area, o = {}) { const run = G.run; return new Promise((ok, no) => { G.pend = { area: typeof area === 'function' ? area : () => area, at: G.t, ring: o.ring, delay: o.delay ?? 1.6, any: o.any, ok: p => { G.pend = null; run === G.run ? ok(p) : no(new Stop()); } }; }); }
const inR = (p, r, pad = 24) => p.x > r[0] - pad && p.x < r[0] + r[2] + pad && p.y > r[1] - pad && p.y < r[1] + r[3] + pad;
function press(p) {
  Snd.init();
  if (ST.card && ST.card.skip) { ST.card.skip(); return; }
  if (G.pend && (G.pend.any || inR(p, G.pend.area()))) { G.pend.ok(p); return; }
  for (const a of ST.ac) if (a.kind === 'luna' && a.onTap && inR(p, lunaBox(a), 6)) { a.onTap(a); return; }
  for (const a of ST.ac) if (a.kind === 'person' && a.onTap && inR(p, [a.x - 45 * a.s, a.y - 310 * a.s, 90 * a.s, 310 * a.s], 0)) { a.onTap(a); return; }
  if (G.other) G.other(p);
}

/* ---------- figures ---------- */
function spr(n, c = cx) { const m = CAST[n]; if (!m) return; c.drawImage(IMG.cast, m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7]); }
const SHOULDER = { kalleApron: 37, kalleHammer: 37, felix: 34, linus: 34, emmaTee: 28, emmaStripe: 28, elinYellow: 27, elinBlue: 27, olga: 32, frida: 28 };
// body: coat bodies have both arms; others can lift the right one
const COATS = ['markCoat', 'kalleCoat', 'emmaCoat', 'elinCoat', 'emmaShirt'];
function person(id, x, y, o = {}) { const a = { kind: 'person', id, x, y, s: 1.05, flip: false, body: id, head: id, arm: null, up: 0, upTo: 0, ph: Math.random() * 9, walk: 0, rot: 0, headRot: 0, lookUp: 0, vis: 1, hop: 0, ...o }; ST.ac.push(a); return a; }
function luna(x, y, o = {}) { const a = { kind: 'luna', x, y, s: .8, flip: false, wear: 'coat', pose: 'stand', headRot: 0, headTo: 0, wag: 0, ph: 0, walk: 0, vis: 1, hop: 0, shut: 0, ...o }; ST.ac.push(a); return a; }
const lunaBox = a => [a.x - 100 * a.s, a.y - 210 * a.s, 230 * a.s, 210 * a.s];
function shadow(w, c = cx) { c.save(); c.globalAlpha *= .22; c.fillStyle = '#1b1010'; c.beginPath(); c.ellipse(0, 1, w, w * .13, 0, 0, 7); c.fill(); c.restore(); }
function drawPerson(a, c = cx) {
  if (a.vis <= 0) return; c.save(); c.globalAlpha *= a.vis; c.translate(a.x, a.y);
  if (!a.noShadow) { c.save(); c.scale(a.s, a.s); shadow(44, c); c.restore(); }
  const st = Math.sin(a.ph * 9), idle = Math.sin(G.t * 1.7 + a.ph) * .006;
  c.translate(0, -Math.abs(st) * 7 * a.walk * a.s - a.hop * a.s); c.rotate(a.rot + st * .045 * a.walk + idle * (1 - a.walk)); c.scale(a.flip ? -a.s : a.s, a.s);
  const coat = COATS.includes(a.body), lift = a.arm && !coat;
  spr((coat ? 'b_' : lift ? 'b_' : 'd_') + a.body, c);
  if (a.boa) spr('boa', c);
  if (a.draw) a.draw(c, a);
  c.save(); c.translate(0, -232); c.rotate(a.headRot + Math.sin(G.t * 1.1 + a.ph * 2) * .018); c.translate(0, 232 - a.lookUp * 3); spr('h_' + a.head, c); c.restore();
  if (lift) { const sx = SHOULDER[a.arm] || 29; c.save(); c.translate(sx, -206); c.rotate(-a.up * .42 + (a.armRot || 0)); c.translate(-sx, 206); spr('a_' + a.arm, c); c.restore(); }
  c.restore();
}
function drawLuna(a, c = cx) {
  if (a.vis <= 0) return; c.save(); c.globalAlpha *= a.vis; c.translate(a.x, a.y); c.save(); c.scale(a.s, a.s); if (!a.noShadow) shadow(84, c); c.restore();
  const go = a.walk > .05 && a.pose === 'stand', fr = go ? (Math.floor(a.ph * 4.6) % 2 ? 'a' : 'b') : 'stand';
  c.translate(0, -(go ? Math.abs(Math.sin(a.ph * 14.4)) * 4 : 0) * a.s - a.hop * a.s); c.scale(a.flip ? -a.s : a.s, a.s); c.rotate(a.rot || 0);
  const wag = Math.sin(G.t * 17) * .3 * a.wag, breathe = Math.sin(G.t * 2.1) * .01;
  const head = (dx, dy) => { c.save(); c.translate(64 + dx, -138 + dy); c.rotate(a.headRot + breathe + (go ? Math.sin(a.ph * 14.4) * .03 : 0)); c.translate(-64, 138); spr(a.shut ? 'l_headShut' : 'l_head', c); c.restore(); };
  const w = a.wear;
  if (a.pose === 'stand') { c.save(); c.translate(-86, -116); c.rotate((a.wag > .1 ? .75 : .05) + wag); c.translate(86, 116); spr('l_tail', c); c.restore(); if (w === 'coat') { head(0, 2); spr(`l_coat_${fr}`, c); } else { spr(`l_harn_${fr}`, c); head(0, 2); } if (a.rider) a.rider(c, a); }
  if (a.pose === 'sit') { c.save(); c.translate(-56, -6); c.rotate(wag * .8); c.translate(56, 6); spr('l_tailSit', c); c.restore(); if (w === 'coat') { head(-42, -6); spr('l_sit_coat', c); } else { spr('l_sit_harn', c); head(-42, -6); } }
  if (a.pose === 'lie') { spr('blanket', c); spr('l_lie', c); head(-12, 78); }
  c.restore();
}
function rider(c) { c.save(); c.translate(-14, -146); c.scale(1.02, 1.02); spr('kid', c); spr('h_kid', c); c.save(); c.translate(-27, -34); c.rotate(-.2); spr('sloth', c); c.restore(); c.restore(); }
function walk(a, x, v = 190, o = {}) { const d = Math.abs(x - a.x) / v; if (a.kind === 'luna') a.flip = x < a.x; a.walk = 1; return tween(a, { x, ...(o.y != null ? { y: o.y } : {}) }, d, t => t).then(() => { a.walk = 0; }); }
const toast = a => { a.up = 0; return tween(a, { up: 1 }, .18).then(() => tween(a, { up: 0 }, .5)); };
const hop = (a, h = 16) => tween(a, { hop: h }, .12).then(() => tween(a, { hop: 0 }, .16));
function leash(m, l, c = cx) { if (!l.leash || l.vis <= 0) return; const hx = m.x + (l.x < m.x ? -38 : 38) * m.s, hy = m.y - 128 * m.s, q = l.flip ? -1 : 1, px = l.x + q * (l.pose === 'sit' ? 6 : 42) * l.s, py = l.y - (l.pose === 'sit' ? 140 : 150) * l.s; const slack = clamp(1 - Math.hypot(hx - px, hy - py) / 320) * 120; c.strokeStyle = '#3f5c33'; c.lineWidth = 5.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + px) / 2, Math.max(hy, py) + slack, px, py); c.stroke(); c.strokeStyle = '#a5c98a'; c.lineWidth = 3; c.stroke(); }

/* ---------- words ---------- */
const say = (text, d) => { ST.cap = { text, a: 0 }; const me = ST.cap; tween(me, { a: 1 }, .35); if (d) wait(d).then(() => { if (ST.cap === me) tween(me, { a: 0 }, .35); }).catch(() => {}); };
const hush = () => ST.cap && tween(ST.cap, { a: 0 }, .3);
const bubble = (text, x, y, tx, ty) => { const b = { text, x, y, tx, ty, a: 0 }; ST.bub.push(b); tween(b, { a: 1 }, .16); return b; };
function plate(x, y, w, h, c = cx) { c.fillStyle = CREAM; c.beginPath(); c.roundRect(x, y, w, h, 5); c.fill(); c.strokeStyle = OX; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x + 5, y + 5, w - 10, h - 10, 3); c.stroke(); }
function drawWords() {
  if (ST.cap && ST.cap.a > 0) { cx.save(); cx.globalAlpha = ST.cap.a; cx.font = `500 34px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const w = cx.measureText(ST.cap.text).width + 76; plate(800 - w / 2, 46, w, 62); cx.fillStyle = INK; cx.fillText(ST.cap.text, 800, 79); cx.restore(); }
  for (const b of ST.bub) if (b.a > 0) { cx.save(); cx.globalAlpha = b.a; cx.font = `500 38px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; const w = cx.measureText(b.text).width + 58, h = 68; cx.translate(b.x, b.y); cx.scale(.7 + .3 * b.a, .7 + .3 * b.a); const L = () => { cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, 30); }; const T = () => { const q = Math.sign(b.tx - b.x) || 1; cx.beginPath(); cx.moveTo(q * 8, h / 2 - 12); cx.quadraticCurveTo(q * 20, h / 2 + 14, b.tx - b.x, b.ty - b.y); cx.quadraticCurveTo(q * 36, h / 2 + 8, q * 34, h / 2 - 12); cx.closePath(); }; cx.strokeStyle = INK; cx.lineWidth = 6; L(); cx.stroke(); if (b.tx != null) { T(); cx.stroke(); } cx.fillStyle = '#fffaf0'; L(); cx.fill(); if (b.tx != null) { T(); cx.fill(); } cx.fillStyle = INK; cx.fillText(b.text, 0, 3); cx.restore(); }
  if (ST.card && ST.card.a > 0) { cx.save(); cx.globalAlpha = ST.card.a; cx.fillStyle = ST.card.bg || '#e9b9a6'; cx.fillRect(0, 0, W, H); cx.strokeStyle = OX; cx.lineWidth = 4; cx.strokeRect(44, 44, W - 88, H - 88); cx.lineWidth = 1.5; cx.strokeRect(56, 56, W - 112, H - 112); cx.fillStyle = ST.card.ink || OX; cx.font = `500 62px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(ST.card.text, 800, 452); cx.restore(); }
}
// full title card; change() happens behind it, a tap moves on
async function card(text, change, d = 1.9, bg) { const c = ST.card = { text, a: 0, bg }; await tween(c, { a: 1 }, .4); if (change) change(); ST.card = c; const run = G.run; await new Promise((ok, no) => { let done = false; const go = () => { if (!done) { done = true; c.skip = null; run === G.run ? ok() : no(new Stop()); } }; c.skip = go; wait(d).then(go).catch(() => {}); }); await tween(c, { a: 0 }, .4); if (ST.card === c) ST.card = null; }
const black = (a, d = .7, col) => { if (col) ST.darkCol = col; return tween(ST, { dark: a }, d); };

/* ---------- frame ---------- */
function snowStep(dt) { const want = ST.snow * 230; while (ST.flakes.length < want) ST.flakes.push({ x: rnd(0, W), y: ST.snowFull ? rnd(-20, H) : rnd(-60, -10), r: rnd(1.8, 5.2), v: rnd(38, 92), p: rnd(0, 7) }); for (const f of ST.flakes) { f.y += f.v * dt; f.x += Math.sin(G.t * .8 + f.p) * 16 * dt; if (f.y > H + 10) { f.y = -12; f.x = rnd(0, W); } } }
function drawBg(n, al = 1) { const im = IMG[n]; if (!im) return; cx.save(); cx.globalAlpha = al; if (ST.bgBlur) cx.filter = `blur(${ST.bgBlur}px)`; const dy = ST.bgDy || 0; if (dy) cx.drawImage(im, 0, 0, im.width, 4, 0, 0, W, dy + 2); cx.drawImage(im, 0, dy, W, H); cx.restore(); }
let last = 0, K = 1;
const ghost = document.createElement('canvas');
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (ms - last) / 1000 || 0) * SPEED; last = ms; G.t += dt;
  for (const w of [...G.tweens]) { const k = w.d <= 0 ? 1 : clamp((G.t - w.t0) / w.d); for (const p in w.to) w.o[p] = lerp(w.from[p], w.to[p], w.e(k)); if (k >= 1) { G.tweens.splice(G.tweens.indexOf(w), 1); w.ok(); } }
  for (const w of [...G.waits]) if (G.t >= w.at) { G.waits.splice(G.waits.indexOf(w), 1); w.ok(); }
  for (const a of ST.ac) { if (a.walk) { const p0 = Math.floor(a.ph * 2.9); a.ph += dt; if (Math.floor(a.ph * 2.9) !== p0 && !a.silent) Snd.play(a.kind === 'luna' ? 'paw' : 'step', .5); } if (a.kind === 'luna' && a.track) { const t = a.track(); const q = a.flip ? -1 : 1, ang = Math.atan2(-(t.y - (a.y - 190 * a.s)), Math.max(40, (t.x - a.x) * q)); a.headRot = lerp(a.headRot, clamp(-ang * .7, -.62, .4), 1 - Math.pow(.02, dt)); } }
  if (ST.tick) ST.tick(dt);
  if (ST.snow > 0) snowStep(dt);
  cx.setTransform(K, 0, 0, K, 0, 0); cx.fillStyle = ST.darkCol; cx.fillRect(0, 0, W, H); cx.save();
  const z = ST.zoom, d = ST.drunk;
  if (z[0] !== 1) { cx.translate(W / 2, H / 2); cx.scale(z[0], z[0]); cx.translate(-z[1], -z[2]); }
  if (d) { cx.translate(800 + Math.sin(G.t * .9) * 26 * d, 450 + Math.sin(G.t * 1.3) * 12 * d); cx.rotate(Math.sin(G.t * .75) * .035 * d); const k = 1 + .07 * Math.min(1, d * 1.4) + Math.sin(G.t * .6) * .012 * d; cx.scale(k, k); cx.translate(-800, -450); }
  if (ST.bg) drawBg(ST.bg); if (ST.bg2 && ST.bgMix > 0) drawBg(ST.bg2, ST.bgMix);
  ST.under.forEach(f => f(cx));
  for (const a of [...ST.ac].sort((p, q) => (p.z ?? p.y) - (q.z ?? q.y))) { if (a.clip) { cx.save(); cx.beginPath(); a.clip.forEach(r => cx.rect(...r)); cx.clip(); } a.kind === 'luna' ? drawLuna(a) : a.kind === 'person' ? drawPerson(a) : a.paint(cx, a); if (a.clip) cx.restore(); }
  ST.over.forEach(f => f(cx));
  if (ST.snow > 0) { cx.fillStyle = '#fff'; for (const f of ST.flakes) { cx.globalAlpha = .9; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
  cx.restore();
  if (d > .25) { ghost.width = 800; ghost.height = 450; const g = ghost.getContext('2d'); g.drawImage(cv, 0, 0, 800, 450); cx.save(); cx.globalAlpha = Math.min(.42, (d - .25) * .5); cx.drawImage(ghost, Math.sin(G.t * .8) * 34 * d + 12 * d, Math.cos(G.t * .6) * 10 * d, W, H); cx.restore(); }
  ST.top.forEach(f => f(cx));
  if (ST.lids > 0) { cx.fillStyle = '#120a0c'; const h = H * .62 * ST.lids; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(W, 0); cx.lineTo(W, h * .8); cx.quadraticCurveTo(800, h * 1.25, 0, h * .8); cx.fill(); cx.beginPath(); cx.moveTo(0, H); cx.lineTo(W, H); cx.lineTo(W, H - h * .8); cx.quadraticCurveTo(800, H - h * 1.25, 0, H - h * .8); cx.fill(); }
  if (ST.dark > 0) { cx.globalAlpha = ST.dark; cx.fillStyle = ST.darkCol; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  const p = G.pend; if (p && G.t - p.at > p.delay && p.ring !== false && !ST.card) { const r = p.area(), x = p.ring ? p.ring[0] : r[0] + r[2] / 2, y = p.ring ? p.ring[1] : r[1] + r[3] / 2, k = (G.t * .9) % 1, al = clamp((G.t - p.at - p.delay) * 2); cx.save(); cx.globalAlpha = al; cx.fillStyle = CREAM; cx.strokeStyle = OX; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, 11, 0, 7); cx.fill(); cx.stroke(); cx.globalAlpha = al * (1 - k); cx.lineWidth = 6; cx.strokeStyle = INK; cx.beginPath(); cx.arc(x, y, 14 + k * 34, 0, 7); cx.stroke(); cx.lineWidth = 3.5; cx.strokeStyle = CREAM; cx.stroke(); cx.restore(); }
  drawWords();
}

/* ---------- fitting the window ---------- */
function fit() { const vw = innerWidth, vh = innerHeight, m = Math.min(vw, vh) < 520 ? 12 : 34, k = Math.min((vw - m * 2) / W, (vh - m * 2) / H), w = Math.round(W * k), h = Math.round(H * k); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(Math.min(2400, w * dpr)); cv.height = Math.round(cv.width * H / W); K = cv.width / W; document.body.classList.toggle('tall', vh > vw * 1.1); }
addEventListener('resize', fit); fit();
const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); G.ptr = { ...at(e), down: true }; press(G.ptr); });
addEventListener('pointermove', e => { const p = at(e); G.ptr.x = p.x; G.ptr.y = p.y; if (G.ptr.down && G.drag) G.drag(G.ptr); cv.style.cursor = G.pend && inR(p, G.pend.area()) ? 'pointer' : 'default'; });
addEventListener('pointerup', () => { G.ptr.down = false; }); addEventListener('pointercancel', () => { G.ptr.down = false; });
addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (ST.card && ST.card.skip) ST.card.skip(); else if (G.pend) { const r = G.pend.area(); press({ x: r[0] + r[2] / 2, y: r[1] + r[3] / 2 }); } } if (e.key === 'ArrowRight') G.key = 1; if (e.key === 'ArrowLeft') G.key = -1; });
addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) G.key = 0; });
