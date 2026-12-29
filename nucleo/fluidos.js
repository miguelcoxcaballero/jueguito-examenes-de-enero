// Propiedades reales de fluidos (tablas de CoolProp, referencia IIR). SI salvo h y s, en kJ/kg y kJ/(kg K).
const url = new URL('../datos/fluidos.json', import.meta.url);
let D;
if (typeof process !== 'undefined' && process.versions?.node && typeof document === 'undefined') {
  const fs = await import('node:fs'); D = JSON.parse(fs.readFileSync(url, 'utf8'));
} else D = await (await fetch(url)).json();
const lerp = (a, b, t) => a + (b - a) * t;
function busca(n, f, x) { let a = 0, b = n - 1; const cre = f(b) > f(a); while (b - a > 1) { const m = (a + b) >> 1; ((f(m) <= x) === cre) ? a = m : b = m; } return [a, (x - f(a)) / (f(a + 1) - f(a))]; }
export const FLUIDOS = Object.keys(D);
export function info(f) { const { M, Tc, pc, Tt } = D[f]; return { M, Tc, pc, Tt, R: 8314.462 / M }; }
const NOM = ['T', 'p', 'vl', 'vv', 'hl', 'hv', 'sl', 'sv'];
function fila(f, i, t) { const s = D[f].sat, o = {}; NOM.forEach((k, j) => { o[k] = (k === 'p' || k === 'vv') ? Math.exp(lerp(Math.log(s[i][j]), Math.log(s[i + 1][j]), t)) : lerp(s[i][j], s[i + 1][j], t); }); o.l = o.hv - o.hl; o.ul = o.hl - o.p * o.vl / 1e3; o.uv = o.hv - o.p * o.vv / 1e3; return o; }
/** Saturación a T (K). vl,vv m³/kg; hl,hv,ul,uv,l kJ/kg; p en Pa. */
export function satT(f, T) { const s = D[f].sat; const [i, t] = busca(s.length, i => s[i][0], T); return fila(f, i, t); }
/** Saturación a p (Pa). */
export function satP(f, p) { const s = D[f].sat; const [i, t] = busca(s.length, i => Math.log(s[i][1]), Math.log(p)); return fila(f, i, t); }
function enFila(g, k, x) { const v = g.v, [i, t] = busca(v.length, i => v[i][k], x); return [0, 1, 2, 3].map(j => lerp(v[i][j], v[i + 1][j], t)); }
function vap(f, p, k, x) {
  const G = D[f].vap, [i, t] = busca(G.length, i => Math.log(G[i].p), Math.log(p));
  if (k === 0) { // a T fija se interpola el sobrecalentamiento para no cruzar la campana
    const Ts = satP(f, p).T, d = x - Ts, a = enFila(G[i], 0, G[i].v[0][0] + d), b = enFila(G[i + 1], 0, G[i + 1].v[0][0] + d);
    return { T: x, p, v: Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), t)), h: lerp(a[2], b[2], t), s: lerp(a[3], b[3], t) };
  }
  const a = enFila(G[i], k, x), b = enFila(G[i + 1], k, x);
  return { T: lerp(a[0], b[0], t), p, v: Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), t)), h: lerp(a[2], b[2], t), s: lerp(a[3], b[3], t) };
}
/** Vapor sobrecalentado {T,p,v,h,s} a T (K) y p (Pa). */ export const vapTp = (f, T, p) => vap(f, p, 0, T);
/** Vapor a presión p y entropía s. */ export const vapPs = (f, p, s) => vap(f, p, 3, s);
/** Vapor a presión p y entalpía h. */ export const vapPh = (f, p, h) => vap(f, p, 2, h);
/** Líquido subenfriado: propiedades del líquido saturado a T (aproximación de clase). */
export const liqT = (f, T) => { const s = satT(f, T); return { T, v: s.vl, h: s.hl, s: s.sl }; };
/** Estado cualquiera a (p,h): fase, título, T, s, v. */
export function estadoPh(f, p, h) {
  const s = satP(f, p);
  if (h < s.hl) { const S = D[f].sat, [i, t] = busca(S.length, i => S[i][4], Math.max(h, S[0][4])); const q = fila(f, i, t); return { fase: 'liquido', x: 0, T: q.T, p, h, s: q.sl, v: q.vl }; }
  if (h <= s.hv) { const x = (h - s.hl) / s.l; return { fase: 'mezcla', x, T: s.T, p, h, s: lerp(s.sl, s.sv, x), v: lerp(s.vl, s.vv, x) }; }
  return { fase: 'vapor', x: 1, ...vapPh(f, p, h) };
}
