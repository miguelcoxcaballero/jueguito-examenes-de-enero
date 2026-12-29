// Sonido sintetizado: sin ficheros. Cada juego pide un ambiente y dispara efectos.
let ctx, maestro, amb, vol = 0.7;
export function despierta() { if (!ctx) { ctx = new AudioContext(); maestro = ctx.createGain(); const c = ctx.createDynamicsCompressor(); maestro.connect(c).connect(ctx.destination); maestro.gain.value = vol; amb = ctx.createGain(); amb.connect(maestro); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
export function volumen(v) { vol = v; if (maestro) maestro.gain.setTargetAtTime(v, ctx.currentTime, 0.05); }
let ruidoB; function ruido() { if (!ruidoB) { ruidoB = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = ruidoB.getChannelData(0); let m = 0; for (let i = 0; i < d.length; i++) { m = 0.97 * m + 0.03 * (Math.random() * 2 - 1); d[i] = m * 6 + (Math.random() * 2 - 1) * 0.25; } } const s = ctx.createBufferSource(); s.buffer = ruidoB; s.loop = true; s.loopStart = Math.random() * 2; return s; }
const env = (g, t, a, d, p) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
export function soplo({ f = 1200, f2 = f, q = 1, a = 0.01, d = 0.2, g = 0.3, tipo = 'bandpass' } = {}) { if (!ctx) return; const t = ctx.currentTime, s = ruido(), b = ctx.createBiquadFilter(), e = ctx.createGain(); b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(e, t, a, d, g); s.connect(b).connect(e).connect(maestro); s.start(t, Math.random() * 3); s.stop(t + a + d + 0.05); }
export function nota({ f = 440, f2 = f, a = 0.005, d = 0.3, g = 0.2, tipo = 'sine', r = 0 } = {}) { if (!ctx) return; const t = ctx.currentTime + r, o = ctx.createOscillator(), e = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(e, t, a, d, g); o.connect(e).connect(maestro); o.start(t); o.stop(t + a + d + 0.05); }
/** Campana inarmónica: metal, copas, relojes. */
export function campana(f = 520, g = 0.12, d = 1.8) { [1, 2.76, 5.4, 8.93].forEach((k, i) => nota({ f: f * k, d: d / (1 + i * 0.8), g: g / (1 + i * 1.4) })); }
export const golpe = (f = 90, g = 0.5) => { nota({ f: f * 1.8, f2: f * 0.6, d: 0.18, g }); soplo({ f: 900, f2: 200, d: 0.08, g: g * 0.5, tipo: 'lowpass' }); };
export const carta = () => soplo({ f: 2600, f2: 1100, d: 0.11, g: 0.22, q: 0.7 });
export const tecla = () => { soplo({ f: 3200, f2: 1800, a: 0.002, d: 0.03, g: 0.25, q: 2 }); nota({ f: 180, f2: 120, d: 0.04, g: 0.12 }); };
export const acierto = () => { [0, 4, 7].forEach((s, i) => nota({ f: 392 * 2 ** (s / 12), d: 0.7, g: 0.07, r: i * 0.07, tipo: 'triangle' })); };
export const fallo = () => { nota({ f: 150, f2: 72, d: 0.6, g: 0.25, tipo: 'sawtooth' }); golpe(60, 0.4); };
/** Ambiente continuo. capas: [{tipo:'viento'|'zumbido', f, g, vaiven}] Devuelve {nivel(i,v), para()} */
export function ambiente(capas) {
  despierta(); const todo = capas.map(c => {
    const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(c.g, ctx.currentTime, 1.5); let fin;
    if (c.tipo === 'viento') { const s = ruido(), b = ctx.createBiquadFilter(), l = ctx.createOscillator(), lg = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = c.f; b.Q.value = c.q ?? 0.8; l.frequency.value = c.vaiven ?? 0.07; lg.gain.value = c.f * 0.45; l.connect(lg).connect(b.frequency); s.connect(b).connect(g); s.start(); l.start(); fin = [s, l]; }
    else { const o = [1, 1.004, 2.01].map((k, i) => { const x = ctx.createOscillator(), y = ctx.createGain(); x.type = c.onda || 'triangle'; x.frequency.value = c.f * k; y.gain.value = [1, 0.8, 0.25][i]; x.connect(y).connect(g); x.start(); return x; }); fin = o; g.osc = o; }
    g.connect(amb); return { g, fin, c };
  });
  return { nivel: (i, v) => todo[i].g.gain.setTargetAtTime(v, ctx.currentTime, 0.3), tono: (i, f) => todo[i].g.osc?.forEach((o, k) => o.frequency.setTargetAtTime(f * [1, 1.004, 2.01][k], ctx.currentTime, 0.2)), para: () => todo.forEach(t => { t.g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); setTimeout(() => t.fin.forEach(x => x.stop()), 2500); }) };
}
