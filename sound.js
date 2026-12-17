// all sound is made in the browser, no recordings
const Snd = (() => {
  let ac, master, beds = {}, noiseBuf, muted = false, song = null;
  const now = () => ac.currentTime;
  function init() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.9;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); let b = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = b * 4 + w * 0.12; }
    ac.resume();
  }
  const noise = (loop) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = !!loop; s.loopStart = 0; return s; };
  const filt = (type, f, q) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q || 0.7; return n; };
  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function burst(t, f, q, peak, d, type = 'bandpass') { const s = noise(), fl = filt(type, f, q), g = gain(0); s.connect(fl); fl.connect(g); g.connect(master); env(g, t, 0.004, peak, d); s.start(t, Math.random() * 3); s.stop(t + d + 0.1); }
  function tone(t, f, peak, d, type = 'sine', a = 0.004, to = master) { const o = ac.createOscillator(), g = gain(0); o.type = type; o.frequency.value = f; o.connect(g); g.connect(to); env(g, t, a, peak, d); o.start(t); o.stop(t + a + d + 0.05); return o; }
  const make = {
    wind(out) { const s = noise(true), f = filt('bandpass', 420, 1.6), l = ac.createOscillator(), lg = gain(220); l.frequency.value = 0.11; l.connect(lg); lg.connect(f.frequency); const l2 = ac.createOscillator(), g = gain(0.7), lg2 = gain(0.3); l2.frequency.value = 0.17; l2.connect(lg2); lg2.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); [s, l, l2].forEach(n => n.start()); return [s, l, l2]; },
    street(out) { const s = noise(true), f = filt('lowpass', 300); s.connect(f); const g = gain(0.35); f.connect(g); g.connect(out); s.start(); return [s]; },
    quiet(out) { const s = noise(true), f = filt('lowpass', 180); s.connect(f); const g = gain(0.22); f.connect(g); g.connect(out); s.start(); return [s]; },
    // a room full of people: many small voices made of filtered buzz
    room(out) {
      const ns = [], s = noise(true), f = filt('bandpass', 480, 0.6), g0 = gain(0.22); s.connect(f); f.connect(g0); g0.connect(out); s.start(); ns.push(s);
      for (let i = 0; i < 11; i++) {
        const o = ac.createOscillator(); o.type = 'sawtooth'; const base = i % 2 ? 105 + Math.random() * 45 : 180 + Math.random() * 70; o.frequency.value = base;
        const f1 = filt('bandpass', 500, 5), f2 = filt('bandpass', 1300, 7), g = gain(0), p = ac.createStereoPanner ? ac.createStereoPanner() : gain(1); if (p.pan) p.pan.value = Math.random() * 1.6 - 0.8;
        o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(p); p.connect(out); o.start(); ns.push(o);
        let t = now() + Math.random() * 2;
        const id = setInterval(() => { while (t < now() + 1.2) { const syl = 3 + Math.floor(Math.random() * 9); for (let k = 0; k < syl; k++) { const d = 0.1 + Math.random() * 0.13; g.gain.setTargetAtTime(0.10 + Math.random() * 0.08, t, 0.02); g.gain.setTargetAtTime(0.004, t + d * 0.7, 0.025); f1.frequency.setTargetAtTime(320 + Math.random() * 520, t, 0.03); f2.frequency.setTargetAtTime(900 + Math.random() * 1300, t, 0.03); o.frequency.setTargetAtTime(base * (0.9 + Math.random() * 0.3), t, 0.05); t += d; } t += 0.4 + Math.random() * 2.6; } }, 400);
        ns.push({ stop() { clearInterval(id); } });
      }
      return ns;
    },
    cutlery(out) { const id = setInterval(() => { if (Math.random() < 0.6) { const t = now(), lp = filt('lowpass', 1500), g = gain(1); lp.connect(g); g.connect(out); const f = 1700 + Math.random() * 1600; tone(t, f, 0.25, 0.25, 'sine', 0.002, lp); tone(t, f * 1.51, 0.12, 0.18, 'sine', 0.002, lp); } }, 420); const r = make.room(gainTo(out, 0.25)); return [...r, { stop() { clearInterval(id); } }]; }
  };
  const gainTo = (out, v) => { const g = gain(v), lp = filt('lowpass', 600); lp.connect(g); g.connect(out); return lp; };
  function bed(name, vol = 1, fade = 1.2) {           // set one bed's level; starts it when needed
    if (!ac) return;
    let b = beds[name];
    if (!b) { if (vol <= 0) return; const g = gain(0.0001); g.connect(master); b = beds[name] = { g, nodes: make[name](g) }; }
    b.g.gain.cancelScheduledValues(now()); b.g.gain.setTargetAtTime(vol, now(), fade / 3);
    clearTimeout(b.kill);
    if (vol <= 0) b.kill = setTimeout(() => { b.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); delete beds[name]; }, fade * 1500);
  }
  function only(map, fade) { if (!ac) return; for (const k in beds) if (!(k in map)) bed(k, 0, fade); for (const k in map) bed(k, map[k], fade); }
  const fx = {
    knock(n = 2) { for (let i = 0; i < n; i++) { const t = now() + i * 0.19; burst(t, 260, 3, 1.1, 0.09); tone(t, 150, 0.5, 0.1, 'triangle'); } },
    rattle() { for (let i = 0; i < 3; i++) { const t = now() + i * 0.1; burst(t, 1500, 4, 0.5, 0.06); tone(t, 210, 0.25, 0.07, 'square'); } },
    glass() { for (let i = 0; i < 2; i++) { const t = now() + i * 0.17; burst(t, 1900, 9, 0.9, 0.06); tone(t, 900, 0.16, 0.09); } },
    hammer() { const t = now(); burst(t, 900, 2, 0.55, 0.06); tone(t, 190, 0.3, 0.09, 'triangle'); tone(t, 1380, 0.07, 0.22); },
    step(s = 1) { const t = now(); burst(t, 320 + Math.random() * 90, 1.4, 0.5 * s, 0.07); },
    paw() { burst(now(), 1500, 2, 0.1, 0.04); },
    clink(p = 1) { const t = now(), f = 2100 * p * (0.96 + Math.random() * 0.08); tone(t, f, 0.16, 0.9); tone(t, f * 1.53, 0.09, 0.6); tone(t, f * 2.41, 0.05, 0.35); burst(t, 5000, 2, 0.15, 0.02); },
    pop() { const t = now(); tone(t, 420, 0.4, 0.06); burst(t, 900, 1, 0.8, 0.05); for (let i = 0; i < 6; i++) tone(t + 0.15 + i * 0.07, 500 + i * 60 + Math.random() * 80, 0.1, 0.06); },
    puff() { burst(now(), 900, 0.6, 0.35, 0.4); },
    pour() { const t = now(), s = noise(), f = filt('bandpass', 500, 1.6), g = gain(0); s.connect(f); f.connect(g); g.connect(master); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1250, t + 2.8); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55, t + 0.2); g.gain.setValueAtTime(0.55, t + 2.5); g.gain.linearRampToValueAtTime(0.0001, t + 3); s.start(t); s.stop(t + 3.1); for (let i = 0; i < 34; i++) tone(t + Math.random() * 2.7, 300 + i * 14 + Math.random() * 200, 0.06, 0.05); },
    door() { const t = now(); burst(t, 500, 1, 0.5, 0.18); tone(t + 0.12, 1568, 0.12, 1.2); tone(t + 0.2, 2093, 0.1, 1.2); },
    chime(i) { const sc = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31]; const f = 392 * Math.pow(2, sc[i % sc.length] / 12), t = now(); tone(t, f, 0.22, 2.4); tone(t, f * 2, 0.08, 1.6); tone(t, f * 4.02, 0.03, 0.8); },
    star() { [392, 494, 587, 784, 988, 1175].forEach((f, i) => { tone(now() + i * 0.09, f, 0.16, 3.2); tone(now() + i * 0.09, f * 2, 0.06, 2); }); },
    laugh() { const t = now(), b = 190 + Math.random() * 120; for (let i = 0; i < 5; i++) { const o = ac.createOscillator(), f = filt('bandpass', 800, 3), g = gain(0); o.type = 'sawtooth'; o.frequency.setValueAtTime(b * (1.25 - i * 0.05), t + i * 0.15); o.frequency.linearRampToValueAtTime(b * (1 - i * 0.05), t + i * 0.15 + 0.1); o.connect(f); f.connect(g); g.connect(master); env(g, t + i * 0.15, 0.015, 0.22, 0.1); o.start(t + i * 0.15); o.stop(t + i * 0.15 + 0.16); } },
    pant() { for (let i = 0; i < 6; i++) burst(now() + i * 0.14, 1800, 1, 0.12, 0.08); }
  };
  const play = (n, ...a) => { if (ac) try { fx[n](...a); } catch (e) { console.error('sound', n, e.message); } };
  // Placeholder carol: "Stilla natt" (Gruber, 1818, free to use), soft humming voices and bells.
  // A recording in audio/carol.mp3 takes its place when CAROL_FILE is set.
  function carol(file, done) {
    if (!ac) return;
    if (file) { song = new Audio(file); song.volume = muted ? 0 : 1; song.onended = done; song.play().catch(() => carol(null, done)); return; }
    const t0 = now() + 0.6, B = 0.56, N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const hz = s => 261.63 * Math.pow(2, (N[s[0]] + 12 * (+s[1] - 4)) / 12);
    const bus = gain(0.9), dl = ac.createDelay(1), fb = gain(0.42), wet = gain(0.45), lp = filt('lowpass', 2200); dl.delayTime.value = 0.23; bus.connect(master); bus.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(master);
    const mel = 'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1 G4 1 E4 1 G4 1.5 F4 .5 D4 1 C4 6'.split(' ');
    const ch = [['C3', 'E4', 'G3', 4], ['G3', 'D4', 'B3', 1], ['C3', 'E4', 'G3', 1], ['F3', 'C4', 'A3', 1], ['C3', 'E4', 'G3', 1], ['F3', 'C4', 'A3', 1], ['C3', 'E4', 'G3', 1], ['G3', 'D4', 'B3', 1], ['C3', 'E4', 'G3', 2], ['C3', 'E4', 'G3', 1], ['G3', 'D4', 'F4', 1], ['C3', 'E4', 'G3', 2]];
    ch[1][3] = 2; ch[2][3] = 2; ch[3][3] = 2; ch[4][3] = 2; ch[5][3] = 2; ch[6][3] = 2; ch[7][3] = 2; ch[8][3] = 2;
    const voice = (f, t, d, v) => { for (const det of [-5, 4]) { const o = ac.createOscillator(), o2 = ac.createOscillator(), vib = ac.createOscillator(), vg = gain(f * 0.005), g = gain(0), fl = filt('lowpass', 900); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f; o.detune.value = det; o2.detune.value = -det; vib.frequency.value = 4.6 + Math.random(); vib.connect(vg); vg.connect(o.frequency); o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(bus); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.28, d * 0.4)); g.gain.setValueAtTime(v, t + d * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.22); [o, o2, vib].forEach(n => { n.start(t); n.stop(t + d + 0.3); }); } };
    let end = 0;
    for (let verse = 0; verse < 2; verse++) {
      let t = t0 + verse * (72 * B + 1.2);
      for (let i = 0; i < mel.length; i += 2) { const d = +mel[i + 1] * B, f = hz(mel[i]); voice(f, t, d, 0.085); if (verse) tone(t, f * 2, 0.06, 1.6, 'sine', 0.004, bus); t += d; }
      let c = t0 + verse * (72 * B + 1.2); for (const [a, b, e, bars] of ch) { const d = bars * 3 * B; voice(hz(a), c, d, 0.075); voice(hz(b), c, d, 0.032); voice(hz(e), c, d, 0.042); c += d; } end = Math.max(t, c);
    }
    song = { pause() { bus.gain.setTargetAtTime(0, now(), 0.4); } };
    setTimeout(() => done && done(), (end - now()) * 1000);
  }
  function stopSong() { if (song) { song.pause(); song = null; } }
  function mute(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, now(), 0.05); if (song && 'volume' in song) song.volume = m ? 0 : 1; }
  return { init, bed, only, play, carol, stopSong, mute, get muted() { return muted; } };
})();
