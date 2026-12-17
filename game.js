// ---------- things Mark can change ----------
// Mark's own words, one string per line on screen
const THANKS = ['Tack för att ni skapat en sån fantastisk plats', 'för vår familj att samlas och trivas på.', 'Zissou är en höjdpunkt i vårt 2026 och vi ser fram emot', 'många år till i ert sällskap!'];
const GREETING = ['God jul och gott nytt år', 'önskar Luna, Mark och Elin'];
const CAROL_FILE = null;           // e.g. 'audio/carol.mp3'; null plays the built-in "Stilla natt"
// --------------------------------------------
const DOOR = [331, 330, 122, 280], STEPS = [251, 330, 205, 390], GL = [[465, 259, 60, 214], [543, 251, 239, 224]], GR = [1006, 251, 155, 161];
const STREET = 812, NEAR = .86, COUNTER = [0, 0, 1600, 445];

function sign(c) { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,252,242,.96)'; c.translate(662, 0); c.rotate(-.006); c.font = `700 30px ${FONT}`; c.fillText('BAR', 0, 285); c.font = `700 56px ${FONT}`; c.fillText('ZISSOU', 0, 333); c.font = `500 25px ${FONT}`; c.fillText('ONS-LÖR', 0, 388); c.fillText('12.00 - SENT', 0, 420); c.restore(); }
const ignore = l => { if (l.busy) return; l.busy = 1; tween(l, { headRot: .3, shut: 1 }, .25).then(() => wait(.7)).then(() => tween(l, { headRot: 0, shut: 0 }, .3)).then(() => { l.busy = 0; }).catch(() => {}); };
const toEmma = e => l => { l.flip = e.x < l.x; l.wag = 1.6; hop(l, 14).catch(() => {}); wait(1.2).then(() => { l.wag = 1; }).catch(() => {}); };
function pair(mx, lx, y, s, o = {}) { const m = person('mark', mx, y, { s, body: 'markCoat', head: 'markSad', ...o.m }), l = luna(lx, y + 6, { s: s * .77, leash: true, onTap: ignore, ...o.l }); ST.over.push(c => leash(m, l, c)); return [m, l]; }
const drop = a => { const i = ST.ac.indexOf(a); if (i >= 0) ST.ac.splice(i, 1); };
const thing = (n, x, y, s, o = {}) => { const a = { kind: 'thing', x, y, s, vis: 1, rot: 0, paint(c) { c.save(); c.globalAlpha *= a.vis; c.translate(a.x, a.y); c.rotate(a.rot); c.scale(a.s, a.s); spr(n, c); if (a.more) a.more(c); c.restore(); }, ...o }; ST.ac.push(a); return a; };
function glow(c, x, y, r, col = '255,196,96', a = .5) { if (r < 1) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

const SC = [];
/* 0: the envelope */
SC[0] = async () => {
  ST.darkCol = '#e9b9a6'; ST.dark = 0;
  ST.under.push(c => { c.fillStyle = '#e9b9a6'; c.fillRect(0, 0, W, H); c.strokeStyle = OX; c.lineWidth = 4; c.strokeRect(44, 44, W - 88, H - 88); c.lineWidth = 1.5; c.strokeRect(56, 56, W - 112, H - 112); c.fillStyle = OX; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `500 66px ${FONT}`; c.fillText('Kalle & Emma', 800, 250); c.font = `500 26px ${FONT}`; c.fillText('tryck för att öppna', 800, 770); });
  luna(770, 690, { s: 1.5, wear: 'coat', pose: 'sit' });
  await tap([0, 0, W, H], { ring: false }); Snd.play('door'); ST.darkCol = '#1a0f12'; await black(1, .6);
};
/* 1 and 2: two doors */
async function door(bg, area, word, opt) {
  ST.bg = bg; ST.dark = 1; Snd.only(opt.bed, 1.5);
  const [m, l] = pair(-160, -70, 806, .62); black(0, 1.2);
  walk(l, 655, 175); await walk(m, 560, 175);
  if (opt.intro) { for (const [t, d] of [['Mark och Luna.', 1.3], ['Mark och Luna. Vilsna.', 1], ['Mark och Luna. Vilsna. Frusna.', 1], ['Mark och Luna. Vilsna. Frusna. Hungriga.', 0]]) { say(t); ST.cap.a = 1; await wait(d); } }
  l.pose = 'sit';
  await tap(area, { delay: 1 });
  hush(); l.pose = 'stand'; walk(l, 812, 170, { y: 786 }); await walk(m, 712, 170, { y: 780 });
  Snd.play('rattle'); tween(m, { rot: .05 }, .08).then(() => tween(m, { rot: 0 }, .12)).catch(() => {}); await wait(.7);
  bubble(word, opt.at[0], opt.at[1]); await wait(1.7); tween(m, { headRot: .14 }, .5); await wait(.9);
  ST.bub = []; m.headRot = 0; walk(l, 1800, 230); wait(1.6).then(() => black(1, .9)).catch(() => {}); await wait(.35); await walk(m, 1500, 230);
}
SC[1] = () => door('square', [745, 560, 110, 170], 'Stängt.', { bed: { wind: .9 }, at: [960, 590], intro: true });
SC[2] = () => door('full', [758, 610, 86, 155], 'Stängt.', { bed: { wind: .7 }, at: [945, 590] });
/* 3: the bridge */
SC[3] = async () => {
  ST.bg = 'bridge'; ST.dark = 1; Snd.only({ wind: .55 });
  const [m, l] = pair(-60, 80, 812, .8); black(0, 1); let to = 170;
  ST.tick = dt => { if (G.key) to = clamp(m.x + G.key * 60, 80, 1760); const d = to - m.x, v = Math.min(230 * dt, Math.abs(d)); m.walk = l.walk = Math.abs(d) > 2 ? 1 : 0; m.x += Math.sign(d) * v; if (m.walk) l.flip = d < 0; const lead = l.flip ? -150 : 175; l.x = lerp(l.x, m.x + lead, 1 - Math.pow(.01, dt)); l.y = 818; m.rot = m.walk ? (d < 0 ? -.05 : .05) : 0; };
  G.other = p => { to = clamp(p.x, 80, 1400); }; G.drag = p => { to = clamp(p.x, 80, 1760); };
  const t = tap([1360, 480, 240, 420], { ring: [1480, 700], delay: 1.2 }).then(() => { to = 1760; });
  while (m.x < 1560) { await wait(.05); if (m.x > 1380 && to >= 1380) { G.pend = null; to = 1760; } }
  G.drag = null; await black(1, .6); t.catch(() => {});
};
/* 4: soon */
function tiles(c, r, size, rows, part) { c.save(); c.beginPath(); c.rect(...r); c.clip(); for (let i = 0; i < rows; i++) for (let k = 0; k * size < r[2]; k++) { if (i === rows - 1 && k * size > r[2] * part) continue; c.fillStyle = (i * 3 + k) % 4 ? '#d9d2c2' : '#cfc6b4'; c.fillRect(r[0] + k * size, r[1] + r[3] - (i + 1) * size, size, size); c.strokeStyle = '#a3483c'; c.lineWidth = 1.5; c.strokeRect(r[0] + k * size, r[1] + r[3] - (i + 1) * size, size, size); } c.restore(); }
function front(stage) {
  ST.ac = []; ST.under = []; ST.over = []; ST.bub = [];
  ST.bg = ['march', 'may', 'july'][stage];
  if (stage < 2) ST.under.push(c => { c.globalAlpha = .8; tiles(c, [614, 302, 168, 173], 24, [2, 5][stage], [.45, .7][stage]); tiles(c, [1006, 302, 99, 110], 20, [1, 4][stage], [.7, .6][stage]); c.globalAlpha = 1; });
  ST.under.push(c => { c.save(); c.beginPath(); [...GL, GR].forEach(r => c.rect(...r)); c.clip(); glow(c, 1090, 290, 190, '255,206,120', .5); glow(c, 640, 320, 170, '255,206,120', .28); c.restore(); });
  const k = person('kalle', 1076, 522, { s: .8, body: 'kalleTee', head: 'kalleFlat', arm: 'kalleHammer', clip: [GR], noShadow: 1, z: 1 });
  const e = person('emma', 560, 656, { s: .76, body: 'emmaStripe', head: 'emmaCap', clip: GL, noShadow: 1, z: 1, silent: 1 });
  const [m, l] = pair(1235, 930, STREET, NEAR, { m: { body: ['markCoat', 'markWhite', 'markSummer'][stage] }, l: { wear: stage ? 'harn' : 'coat', pose: 'sit', flip: true } });
  let hit = 0, side = 1, rest = .5; k.work = true;
  ST.tick = dt => {
    if (k.work) { const p = (G.t * 1.25) % 1, r = p < .7 ? -.32 * Math.sin(p / .7 * Math.PI / 2) : lerp(-.32, .5, (p - .7) / .3); k.armRot = r; if (p < hit) Snd.play('hammer'); hit = p; } else { k.armRot = lerp(k.armRot, -.1, .1); }
    if (rest > 0) { rest -= dt; e.walk = 0; } else { e.walk = 1; e.flip = side < 0; e.x += side * 85 * dt; if (e.x > 840 || e.x < 400) { side *= -1; rest = rnd(.4, 1.2); } }
    l.flip = e.x < l.x;
  };
  l.track = () => ({ x: e.x, y: 440 });
  l.onTap = () => {};
  return { k, e, m, l };
}
SC[4] = async () => {
  ST.dark = 1; Snd.only({ street: .6, wind: .2 });
  let now4 = front(0); black(0, 1);
  for (let i = 0; i < 3; i++) {
    const { k, m } = now4;
    await tap(GR, { delay: 1.8, ring: [1030, 392] }); Snd.play('glass'); m.headRot = -.08; await wait(.45);
    k.work = false; k.head = i === 2 ? 'kalle' : 'kalleFlat'; k.arm = null; await tween(k, { rot: -.03, headRot: .06 }, .3);
    bubble(i === 2 ? 'Fredag.' : 'snart.', 1310, 268, 1150, 330);
    if (i === 2) { await wait(.5); m.head = 'markSmile'; hop(m, 12); }
    await wait(1.7);
    if (i < 2) await card('En dag går.', () => { now4 = front(i + 1); }, 1.5, ['#d9c9a8', '#cfe0cf'][i]);
  }
  await black(1, .8);
};
/* 5: Friday */
SC[5] = async () => {
  ST.dark = 1; ST.bg = 'friday'; ST.darkCol = '#1a0f12'; Snd.only({ quiet: .3 });
  ST.under.push(sign); ST.under.push(c => { const f = .4 + Math.sin(G.t * 7) * .04 + Math.sin(G.t * 11) * .03; glow(c, 392, 520, 260, '255,190,90', f); });
  const [m, l] = pair(1290, 1120, STREET, NEAR, { m: { body: 'markSummer', head: 'markSmile' }, l: { wear: 'harn', flip: true } });
  l.track = () => ({ x: 420, y: 560 }); black(0, 1.4); await wait(1.5);
  const e = person('emma', 440, 606, { s: .72, body: 'emmaShirt', head: 'emmaCap', vis: 0, clip: [DOOR], noShadow: 1 });
  Snd.play('door'); tween(e, { vis: 1 }, .4); await walk(e, 392, 60); e.clip = null; e.noShadow = 0; l.wag = 1.4; Snd.play('pant');
  ST.tick = () => { l.rot = l.leash ? Math.sin(G.t * 22) * .012 : 0; m.rot = l.leash ? -.05 + Math.sin(G.t * 22) * .01 : 0; };
  tween(l, { x: 1040 }, .5); tween(e, { s: NEAR }, 1.3); await walk(e, 420, 150, { y: 806 }).then(() => {}); await tween(e, { y: 806 }, .2);
  drop(e); const cr = { kind: 'thing', x: 430, y: 812, z: 812, vis: 1, paint(c) { c.save(); c.translate(this.x, this.y); c.scale(NEAR, NEAR); shadow(60, c); spr('emmaCrouch', c); c.save(); c.translate(16, -138); c.rotate(.12 + Math.sin(G.t * 2) * .02); c.translate(0, 232); spr('h_emmaCap', c); c.restore(); c.translate(98, 2); spr('bowl', c); c.restore(); } }; ST.ac.push(cr);
  const mid = () => [Math.min(m.x, l.x) - 40, 560, Math.abs(m.x - l.x) + 80, 260];
  await tap(mid, { ring: [(m.x + l.x) / 2 + 10, 690], delay: .8 });
  l.leash = false; m.headRot = -.06; l.track = null; l.headRot = -.1; Snd.play('pant'); await walk(l, 655, 900); Snd.only({ room: .25 }, 3);
  await hop(l, 26); l.wag = 2; await tween(l, { headRot: .78 }, .3); walk(m, 860, 190); const k = person('kalle', 372, 606, { s: .74, body: 'kalleApron', head: 'kalle', vis: 0, noShadow: 1, clip: [DOOR], z: 2 }); tween(k, { vis: 1 }, .8);
  await wait(2); await tween(l, { headRot: -.35 }, .3); await hop(l, 20); await wait(1.3);
  ST.darkCol = '#f4c06a'; tween(ST, { dark: 1 }, 1.5); await tween(ST.zoom, { 0: 2.1, 1: 430, 2: 520 }, 1.5, t => t * t);
};
/* the room */
const BACK = { s: 1.5, y: 738, clip: [COUNTER], noShadow: 1, z: 1 }, Fr = 1.5, FY = 866;
function room() { ST.bg = 'room'; ST.under.push(c => { for (const x of [338, 614, 982, 1264]) glow(c, x, 150, 210, '255,205,120', .2 + Math.sin(G.t * 2 + x) * .02); glow(c, 1292, 352, 70, '120,190,255', .28); }); }
const guest = (id, x, o = {}) => person(id, x, FY, { s: Fr, arm: id, up: 0, ...o });
const enter = (id, x, o = {}) => { const a = guest(id, 1720, o); walk(a, x, 620).then(() => toast(a)).catch(() => {}); Snd.play('door'); return a; };
const cheers = n => { for (const a of ST.ac) if (a.arm && a.kind === 'person' && Math.random() < n) wait(rnd(0, .25)).then(() => toast(a)).catch(() => {}); for (let i = 0; i < 1 + n * 3; i++) wait(i * .09).then(() => Snd.play('clink', rnd(.8, 1.2))).catch(() => {}); };
const tapped = p => ST.ac.find(a => a.kind === 'person' && a.arm && inR(p, [a.x - 60, a.y - 460, 120, 460], 0));
/* 6: the first evening */
SC[6] = async () => {
  ST.darkCol = '#f4c06a'; ST.dark = 1; room(); Snd.only({ room: .22 });
  const e = person('emma', 650, BACK.y, { ...BACK, body: 'emmaShirt', head: 'emmaCap' }), k = person('kalle', 955, BACK.y, { ...BACK, body: 'kalleApron', head: 'kalle', arm: 'kalleApron' });
  const l = luna(600, FY, { s: 1.12, wear: 'harn', pose: 'sit', wag: 1 }); l.track = () => ({ x: e.x + 130, y: 300 }); l.onTap = toEmma(e);
  const m = guest('mark', 900, { body: 'markSummer', head: 'markSmile', arm: 'markSummer' });
  let lit = true; const cake = thing('cake', 792, 446, 1.25, { z: 2, more(c) { if (lit) { c.save(); c.translate(3.5, -58); c.scale(1 + Math.sin(G.t * 13) * .06, 1 + Math.sin(G.t * 17) * .09); glow(c, 0, -10, 46, '255,190,90', .55); spr('flame', c); c.restore(); } } });
  await black(0, 1.4); ST.darkCol = '#120a0c';
  const step = async (ring, f) => { const p = await tap([0, 0, W, H], { any: 1, ring, delay: .9 }); if (inR(p, lunaBox(l), 0)) l.onTap(l); const w = tapped(p); if (w) toast(w).catch(() => {}); await f(); };
  await step([796, 385], async () => { lit = false; Snd.play('puff'); await wait(.5); cheers(1); Snd.bed('room', .35); });
  let el; await step([955, 560], async () => { el = enter('elin', 1070, { body: 'elinYellow', head: 'elin', arm: 'elinYellow' }); await wait(1.1); cheers(.8); });
  await step([1120, 560], async () => { Snd.play('pop'); toast(el); enter('felix', 1225); Snd.bed('room', .5); tween(ST, { drunk: .12 }, 2); await wait(.6); });
  await step([1290, 560], async () => { enter('g2', 1370); await wait(.2); enter('g4', 1505); Snd.play('laugh'); tween(ST, { drunk: .25 }, 2); await wait(.6); });
  await step([1120, 560], async () => { Snd.play('pop'); toast(el); const a = guest('g1', -120), b = guest('g3', -260); walk(a, 400, 620); walk(b, 250, 620); Snd.bed('room', .7); tween(ST, { drunk: .4 }, 2); await wait(.6); });
  await step([955, 560], async () => { m.head = 'markShades'; hop(m, 20); cheers(1); Snd.play('laugh'); tween(ST, { drunk: .6 }, 2); await wait(.5); });
  await step([955, 560], async () => { m.boa = 1; hop(m, 26); Snd.play('laugh'); Snd.bed('room', .95); tween(ST, { drunk: .8 }, 2); await wait(.8); el.head = 'elinBrow'; tween(el, { headRot: -.1 }, .4); await wait(.9); });
  await step([1120, 560], async () => { Snd.play('pop'); el.head = 'elin'; el.headRot = 0; toast(el); walk(guest('g5', -120), 110, 620); ST.ac.forEach(a => a.kind === 'person' && wait(rnd(0, .5)).then(() => hop(a, 22)).catch(() => {})); cheers(1); tween(ST, { drunk: 1.05 }, 2); await wait(.6); });
  await step([955, 560], async () => { cheers(1); Snd.play('laugh'); tween(ST, { drunk: 1.5 }, 3); });
  await tween(ST, { lids: .62 }, 1.1); await tween(ST, { lids: .3 }, .5); Snd.bed('room', .25, 2); await tween(ST, { lids: .8 }, 1); await tween(ST, { lids: .62 }, .3); Snd.only({}, 1.5); await tween(ST, { lids: 1.15 }, .9); ST.dark = 1; await wait(.9);
};
/* 7: the next day */
SC[7] = async () => {
  ST.bg = 'july'; ST.dark = 1; ST.under.push(sign); Snd.only({ street: .6 });
  const [m, l] = pair(-140, 30, STREET, NEAR, { m: { body: 'markWhite', head: 'markShades' }, l: { wear: 'harn' } });
  say('Nästa dag.', 3.2); black(0, 1.2); walk(l, 560, 240).then(() => {}); await walk(m, 390, 240); l.flip = true; l.track = () => ({ x: 390, y: 480 }); l.pose = 'stand'; await walk(m, 770, 240); m.headRot = -.1; l.onTap = () => {};
  ST.tick = () => {};
  for (let i = 0; i < 3; i++) {
    const p = await Promise.race([tap([900, 300, 700, 600], { ring: [1440, 700], delay: i ? .8 : 1.2 })]);
    m.headRot = 0; await walk(m, 850 + i * 8, 200); for (let j = 0; j < 2 + i; j++) { m.rot = .1 + i * .03; Snd.play('step', .8); await wait(.16); m.rot = .03; await wait(.12); } if (i === 1) l.pose = 'sit'; m.rot = 0; await walk(m, 770, 260); m.headRot = -.12; await wait(.25);
  }
  await tap(STEPS, { ring: [392, 480], delay: .5 });
  Snd.play('door'); ST.bg2 = 'friday'; tween(ST, { bgMix: 1 }, .8); l.pose = 'stand'; l.track = null; l.headRot = 0; l.wag = 1.5; tween(l, { s: .54 }, .9); walk(l, 420, 330, { y: 640 }).then(() => tween(l, { vis: 0 }, .25)).catch(() => {}); await wait(.3); tween(m, { s: .74 }, 1.5); await walk(m, 425, 300, { y: 640 }); tween(m, { vis: 0 }, .3); await black(1, .7);
  // one Guinness, close up
  ST.ac = []; ST.under = []; ST.over = []; ST.bg2 = null; ST.bg = 'room'; ST.bgBlur = 9; ST.zoom = [1.8, 1000, 520]; Snd.only({ room: .1 });
  const g = { fill: 0, set: 0 }; ST.top.push(c => pint(c, 800, 800, g)); Snd.play('pour'); black(0, .6); await tween(g, { fill: 1 }, 3, t => t); tween(g, { set: 1 }, 6.5, t => t); await wait(4.2);
  await tap([560, 120, 480, 720], { ring: [800, 560], delay: 2.2 }); Snd.play('clink', .7); await wait(.5); await black(1, .7);
};
function pint(c, x, y, g) {
  const hT = 620, wT = 168, wM = 182, wB = 122; c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(20,8,6,.35)'; c.fillRect(-x, -y, W, H); c.fillStyle = '#b8763c'; c.fillRect(-x, -4, W, 120); c.fillStyle = '#8a5326'; c.fillRect(-x, -4, W, 7);
  const path = () => { c.beginPath(); c.moveTo(-wB, 0); c.bezierCurveTo(-wB - 6, -220, -wM, -300, -wM, -430); c.bezierCurveTo(-wM, -520, -wT, -560, -wT, -hT); c.lineTo(wT, -hT); c.bezierCurveTo(wT, -560, wM, -520, wM, -430); c.bezierCurveTo(wM, -300, wB + 6, -220, wB, 0); c.closePath(); };
  c.save(); path(); c.clip(); c.fillStyle = 'rgba(240,236,224,.28)'; c.fillRect(-220, -hT, 440, hT);
  const top = -18 - (hT - 60) * g.fill, dark = clamp(g.set); const gr = c.createLinearGradient(0, top, 0, 0), edge = clamp(.1 + .02 + (1 - dark) * .9, .02, .999);
  gr.addColorStop(0, '#f1dcb0'); gr.addColorStop(clamp(.115), '#ecd2a0'); gr.addColorStop(clamp(.125 + (1 - dark) * .16), dark > .97 ? '#1c0e0b' : `rgb(${Math.round(lerp(172, 28, dark))},${Math.round(lerp(116, 14, dark))},${Math.round(lerp(74, 11, dark))})`); gr.addColorStop(clamp(edge + .05, .14, 1), `rgb(${Math.round(lerp(96, 24, dark))},${Math.round(lerp(58, 11, dark))},${Math.round(lerp(38, 9, dark))})`); gr.addColorStop(1, '#180b09');
  c.fillStyle = gr; c.fillRect(-220, top, 440, -top);
  if (g.fill > .2) { c.globalAlpha = (1 - dark) * .55; for (let i = 0; i < 70; i++) { const s = (i * 73.13) % 1 + i * .61803, px = Math.sin(i * 12.9) * 165, py = top + 70 + ((i * 47 + G.t * (60 + (i % 5) * 22)) % Math.max(1, -top - 70)); c.fillStyle = '#e6c08c'; c.beginPath(); c.ellipse(px, py, 2 + i % 3, 12 + (i % 7) * 4, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(-wT + 22, -hT); c.bezierCurveTo(-wM + 26, -470, -wM + 30, -330, -wB + 8, -30); c.lineTo(-wB + 34, -30); c.bezierCurveTo(-wM + 64, -330, -wM + 60, -470, -wT + 54, -hT); c.fill(); c.restore();
  path(); c.strokeStyle = 'rgba(255,250,236,.75)'; c.lineWidth = 5; c.stroke(); c.restore();
}
/* 8: and the next */
const NIGHTS = [
  { e: [650, 0], k: 950, l: 600, p: [['mark', 900], ['olga', 1130]] },
  { e: [470, 1], k: 800, l: 300, p: [['mark', 860], ['olga', 1060], ['frida', 1330]] },
  { e: [930, 0], k: 660, l: 880, p: [['mark', 640], ['linus', 1120], ['olga', 400], ['frida', 1370]] },
  { e: [720, 1], k: 960, l: 560, p: [['mark', 1010], ['elin', 1160], ['linus', 360], ['olga', 1330], ['frida', 1480], ['g2', 190]] },
  { e: [650, 0], k: 900, l: 640, p: [['mark', 860], ['elin', 1000], ['olga', 460], ['linus', 1160], ['frida', 1440], ['g4', 310], ['g5', 150], ['felix', 1300]] },
  { e: [1060, 1], k: 760, l: 900, p: [['mark', 700], ['elin', 560], ['linus', 1230], ['olga', 400], ['frida', 1500], ['g1', 250], ['g6', 1370], ['g3', 110]], b: ['g2', 'g4', 'g5'] },
  { e: [600, 1], k: 900, l: 760, p: [['mark', 960], ['elin', 1090], ['olga', 1230], ['frida', 1500], ['linus', 440], ['felix', 1370], ['g6', 290], ['g1', 130]], b: ['g2', 'g3', 'g4', 'g5', 'g2'] },
  { e: [840, 1], k: 700, l: 1000, p: [['mark', 660], ['elin', 520], ['olga', 1180], ['frida', 1500], ['linus', 1320], ['felix', 380], ['g3', 240], ['g5', 100]], b: ['g1', 'g4', 'g6', 'g2', 'g5', 'g1'] }];
const LOOK = { mark: { body: 'markWhite', head: 'markSmile', arm: 'markWhite' }, elin: { body: 'elinBlue', head: 'elin', arm: 'elinBlue' }, frida: { arm: 'chin' } };
function night(n) {
  const N = NIGHTS[n]; ST.ac = []; let e;
  person('kalle', N.k, BACK.y, { ...BACK, body: 'kalleApron', head: 'kalle', arm: n % 2 ? 'kalleApron' : null });
  const bx = [180, 480, 780, 1000, 1290, 1440]; (N.b || []).forEach((id, i) => person(id, bx[i] + 20, 800, { s: 1.36, arm: id, z: 3 }));
  e = N.e[1] ? person('emma', N.e[0], FY, { s: Fr, body: n % 2 ? 'emmaStripe' : 'emmaTee', head: 'emmaBun', arm: n % 2 ? 'emmaStripe' : 'emmaTee', z: FY + 1 }) : person('emma', N.e[0], BACK.y, { ...BACK, body: n % 2 ? 'emmaStripe' : 'emmaTee', head: 'emmaBun', arm: n % 2 ? 'emmaStripe' : 'emmaTee' });
  for (const [id, x] of N.p) guest(id, x, LOOK[id] || {});
  const l = luna(N.l, FY + 14, { s: 1.12, wear: 'harn', pose: 'sit', wag: 1, flip: e.x < N.l - 40, z: FY + 9 }); l.track = () => ({ x: e.x + (e.x < l.x - 40 ? -60 : 60), y: N.e[1] ? 470 : 310 }); l.onTap = toEmma(e);
  return l;
}
SC[8] = async () => {
  ST.darkCol = '#120a0c'; ST.dark = 1; room(); let l;
  for (let n = 0; n < NIGHTS.length; n++) {
    l = night(n); Snd.only({ room: .15 + n * .13 }, .4); const q = [.6, .5, .35, .25, .18, .14, .1, .1][n];
    if (n < 2) say('Och nästa.', 2.4); else ST.cap = null;
    black(0, q); wait(q).then(() => cheers(.5 + n * .06)).catch(() => {}); if (n > 2) Snd.play('laugh');
    await wait([1, .7, .4, .25, .15, .1, .1, .1][n]);
    const who = ST.ac.find(a => a.id === (n % 2 ? 'mark' : 'olga')) || ST.ac[0];
    const p = await tap([0, 0, W, H], { any: 1, ring: [who.x + 62, 560], delay: [1.4, 1.1, .8, .6, .5, .5, .5, .8][n] }); if (inR(p, lunaBox(l), 0)) { l.onTap(l); await wait(.5); } Snd.play('clink'); await black(1, q * .8);
  }
  Snd.only({}, 1.5); await wait(.8);
};
/* 9: snow */
const OUT = { kalle: { body: 'kalleCoat', head: 'kalle' }, emma: { body: 'emmaCoat', head: 'emmaBun' }, elin: { body: 'elinCoat', head: 'elin' }, mark: { body: 'markCoat', head: 'markSmile' } };
SC[9] = async () => {
  ST.bg = 'december'; ST.dark = 1; ST.darkCol = '#0b1226'; ST.under.push(sign); Snd.only({ quiet: .35 }, 2); ST.under.push(c => glow(c, 392, 520, 240, '255,190,90', .3 + Math.sin(G.t * 7) * .03));
  black(0, 2); await wait(1.6); tween(ST, { snow: .06 }, 2); await wait(2.6); tween(ST, { snow: .4 }, 9);
  await tap(STEPS, { ring: [392, 480], delay: 1 }); Snd.play('door'); Snd.only({ quiet: .3, room: .08 });
  const line = []; const out = async (a, x) => { const s = a.s; a.s = s * .82; a.vis = 0; line.push(a); tween(a, { vis: 1 }, .3); tween(a, { s }, 1); await walk(a, 430, 90, { y: STREET }); a.walk = 1; walk(a, x, 260).catch(() => {}); };
  const P = (id, x) => out(person(id, 388, 614, { s: NEAR, ...OUT[id] }), x);
  await P('kalle', 1400); await P('emma', 1210); const e = line[1];
  const l = luna(392, 620, { s: NEAR * .8, wear: 'coat', rider }); l.track = () => ({ x: e.x, y: 560 }); l.onTap = toEmma(e); await out(l, 965); l.wag = .7; await P('elin', 730); await P('mark', 590); await wait(1.2); Snd.only({ quiet: .3 }, 2);
  await tap([1250, 300, 350, 600], { ring: [1510, 700], delay: .6, any: 1 });
  line.forEach((a, i) => wait(i * .12).then(() => walk(a, a.x + 1150, 235)).catch(() => {})); await wait(2.6); await black(1, 1.1);
};
/* 10 and 11: the tree, and thank you */
SC[10] = async () => {
  ST.bg = 'tree'; ST.bgDy = 70; ST.dark = 1; ST.darkCol = '#0b1226'; ST.snow = .35; ST.snowFull = 1; Snd.only({ quiet: .3 }, 2);
  const B = [[796, 285], [762, 372], [836, 384], [730, 470], [802, 478], [872, 482], [704, 580], [778, 592], [848, 586], [912, 594], [670, 700], [748, 712], [832, 708], [924, 704]].map(([x, y], i) => ({ x, y, on: 0, sw: i }));
  const Z = { x: 794, y: 205, s: .5, on: 0 };
  ST.under.push(c => {
    for (const b of B) { if (b.on) glow(c, b.x, b.y, 70 * b.on + Math.sin(G.t * 3 + b.sw) * 4, '255,214,120', .46 * b.on); c.save(); c.translate(b.x, b.y - 34); c.rotate(Math.sin(G.t * 1.4 + b.sw) * .06); c.scale(.82, .82); c.translate(0, 76); c.globalAlpha = .62 + .38 * b.on; spr('champ', c); c.restore(); c.globalAlpha = 1; }
    if (Z.on) glow(c, Z.x, Z.y - 80, 250 * Z.on, '255,226,150', .5 * Z.on); c.save(); c.translate(Z.x, Z.y); c.scale(Z.s, Z.s); c.globalAlpha = .6 + .4 * Z.on; spr('zidane', c); c.restore(); c.globalAlpha = 1; const n = B.filter(b => b.on).length; if (n) glow(c, 800, 830, 420, '255,205,120', .02 * n);
  });
  const y = 862, en = person('elin', -260, y, { s: NEAR, ...OUT.elin }), m = person('mark', -380, y, { s: NEAR, ...OUT.mark }), l = luna(1800, y + 8, { s: NEAR * .8, rider, flip: true }), e = person('emma', 1950, y, { s: NEAR, ...OUT.emma }), k = person('kalle', 2080, y, { s: NEAR, ...OUT.kalle }); l.onTap = toEmma(e);
  black(0, 1.6); walk(en, 480, 260); walk(m, 350, 260); walk(k, 1405, 260); walk(e, 1255, 260); await walk(l, 1085, 260); l.flip = false; l.track = () => ({ x: e.x, y: 620 }); l.wag = .8;
  const left = () => B.filter(b => !b.on), light = b => { if (b.on) return; b.on = .01; tween(b, { on: 1 }, .5); Snd.play('chime', B.length - left().length - 1); };
  G.drag = p => left().forEach(b => inR(p, [b.x - 22, b.y - 36, 44, 74], 8) && light(b)); G.other = G.drag;
  while (left().length) { const b = left()[0]; const run = G.run; await new Promise((ok, no) => { const iv = () => { if (run !== G.run) return no(new Stop()); if (b.on) { G.pend = null; return ok(); } if (!G.pend) G.pend = { area: () => [b.x - 22, b.y - 36, 44, 74], at: G.t, delay: 1.1, ok: () => { G.pend = null; light(b); } }; wait(.05).then(iv).catch(no); }; iv(); }); }
  G.drag = G.other = null; await wait(.5);
  await tap([700, 20, 190, 200], { ring: [794, 120], delay: .7 }); Snd.play('star'); tween(Z, { on: 1 }, 1.2); tween(ST, { snow: 1 }, 6);
  for (const a of [en, m, e, k]) { tween(a, { lookUp: 1.6, headRot: a.x < 800 ? .1 : -.1 }, .8); } await wait(3);
  // thank you
  let over = false; Snd.only({}, 3); Snd.carol(CAROL_FILE, () => { over = true; }); const T = { dim: 0, one: 0, two: 0 };
  const text = (c, lines, al, size, gap) => { if (al <= 0) return; c.save(); c.globalAlpha = al; c.fillStyle = CREAM; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `500 ${size}px ${FONT}`; c.shadowColor = 'rgba(8,12,28,.9)'; c.shadowBlur = 16; lines.forEach((t, i) => c.fillText(t, 800, 450 + (i - (lines.length - 1) / 2) * gap)); c.restore(); };
  ST.top.push(c => { if (T.dim > 0) { c.save(); c.globalAlpha = T.dim * .58; c.fillStyle = '#0b1226'; c.fillRect(0, 0, W, H); c.restore(); } text(c, THANKS, T.one, 46, 74); text(c, GREETING, T.two, 60, 88); });
  const t0 = G.t; await wait(4); tween(T, { dim: 1 }, 2.5); await tween(T, { one: 1 }, 2.5); await wait(13); await tween(T, { one: 0 }, 2); await tween(T, { two: 1 }, 2.5); await wait(8);
  while (!over && G.t - t0 < 95) await wait(.3); await wait(3); await black(1, 4); Snd.stopSong(); await wait(1);
};
/* ---------- running it ---------- */
let current = 0;
async function go(n) { G.run++; const run = G.run; Snd.stopSong(); reset(); G.drag = null; current = n; document.body.dataset.scene = n; try { await SC[n](); if (run === G.run) go(n + 1 < SC.length ? n + 1 : 0); } catch (e) { if (!(e instanceof Stop)) { console.error(e); } } }
const names = ['cast', 'square', 'full', 'bridge', 'march', 'may', 'july', 'friday', 'room', 'december', 'tree'];
Promise.all(names.map(n => new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = `img/${n}.webp`; IMG[n] = i; }))).then(() => { document.body.classList.add('ready'); requestAnimationFrame(frame); go(+(location.hash.slice(1) || 0)); });
addEventListener('hashchange', () => go(+location.hash.slice(1) || 0));
document.getElementById('mute').onclick = e => { Snd.mute(!Snd.muted); e.currentTarget.textContent = Snd.muted ? 'ljud av' : 'ljud på'; };
