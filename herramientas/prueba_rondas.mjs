// Comprueba la física de los aparatos: el acierto cabe en el mando, los fallos típicos caen fuera y los datos bastan.
import { APARATOS, juzga, ABRE, INICIO } from '../juegos/banco/rondas.js'; import { semilla, n } from '../nucleo/util.js';
import { CUENTA } from '../juegos/banco/solucion.js'; import katex from '../vendor/katex/katex.mjs';
let mal = 0; const E = (...a) => { mal++; console.log('MAL', ...a); };
for (const A of APARATOS) for (const R of A.rondas) { let muestra; const choca = new Set();
  for (let i = 0; i < 300; i++) { const s = R.gen(semilla(A.id + R.id + i)); muestra ??= s; const M = R.mando;
    if (!Number.isFinite(s.v) || s.v <= M.min || s.v >= M.max) E(A.id, R.id, 'acierto fuera del mando', s.v, JSON.stringify(s.med.map(x => [x.k, x.v])));
    if (juzga(s, R, s.v).q !== 'bien') E(A.id, R.id, 'el acierto no se acepta'); if (juzga(s, R, M.ini).q === 'bien') E(A.id, R.id, 'acierta sin tocar nada', s.v);
    if (Math.max(s.tol || 0, ((s.hi ?? 0) - (s.lo ?? 0)) / 2) < M.paso) E(A.id, R.id, 'el mando es más grueso que la tolerancia', s.tol, M.paso);
    if ((s.fallos || []).length !== (R.fallos || []).length) E(A.id, R.id, 'fallos sin texto'); (s.fallos || []).forEach((f, j) => { if (juzga(s, R, f.v).q === 'bien') choca.add(R.fallos[j].slice(0, 40)); }); }
  for (const k of ['rareza', 'entra', 'corto', 'largo', 'tras']) if (!R[k]) E(A.id, R.id, 'falta', k);
  if (!R.vivo && !muestra.med.some(x => x.sobra)) console.log('nota', A.id, R.id, 'sin dato que sobre'); if (!R.vivo && !R.pistas) E(A.id, R.id, 'sin pistas');
  if (!R.vivo) for (let i = 0; i < 20; i++) { const s = R.gen(semilla('c' + i)), l = CUENTA[`${A.id}/${R.id}`]?.(s, Object.fromEntries(s.med.map(x => [x.k, x.v]))); if (!l) { E('sin cuenta', A.id, R.id); break; } for (const t of l) { if (/NaN|undefined|–/.test(t)) E(A.id, R.id, 'cuenta rota:', t); for (const f of t.matchAll(/\$([^$]+)\$/g)) try { katex.renderToString(f[1], { strict: 'ignore' }); } catch (e) { E(A.id, R.id, e.message); } } if (process.argv.includes('--ver') && !i) l.forEach(t => console.log('   ', t)); }
  for (const t of [R.nota?.f, ...(R.nota?.extra || [])]) if (t) try { katex.renderToString(t); } catch (e) { E(A.id, R.id, e.message); }
  console.log(`${A.id}/${R.id}`.padEnd(20), n(muestra.v), R.mando.u, '±', n(muestra.tol ?? (muestra.hi - muestra.lo) / 2, 2), muestra.med.map(x => `${x.k}=${x.v}`).join(' '), choca.size ? 'A VECES NO DISTINGUE: ' + [...choca].join(' | ') : ''); }
const todas = APARATOS.flatMap(A => A.rondas.map(R => `${A.id}/${R.id}`)), llega = new Set(INICIO), cola = [...INICIO];
while (cola.length) for (const x of ABRE[cola.shift()]) { if (!ABRE[x]) E('rareza que no existe', x); else if (!llega.has(x)) { llega.add(x); cola.push(x); } }
for (const x of todas) if (!llega.has(x)) E('no se llega nunca a', x); for (const x of Object.keys(ABRE)) if (!todas.includes(x)) E('rareza sin ronda', x);
console.log(mal ? mal + ' fallos' : 'Todo cuadra'); process.exit(mal ? 1 : 0);
