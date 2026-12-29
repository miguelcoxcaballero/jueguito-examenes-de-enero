// node herramientas/validar.mjs [termo/fases ...]  Comprueba el contenido entero: estructura, números, LaTeX.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import katex from '../vendor/katex/katex.mjs'; import { semilla, corrige, n } from '../nucleo/util.js';
const raiz = path.resolve(import.meta.dirname, '..'); let err = 0, avisos = 0;
let args = process.argv.slice(2).filter(a => !a.startsWith('-')); const ver = process.argv.includes('--ver');
if (!args.length) for (const d of fs.readdirSync(raiz + '/contenido', { withFileTypes: true })) if (d.isDirectory()) for (const f of fs.readdirSync(raiz + '/contenido/' + d.name)) if (f.endsWith('.js') && f !== 'indice.js') args.push(d.name + '/' + f.slice(0, -3));
const E = (d, m) => { err++; console.log(`  ERROR ${d}: ${m}`); }, A = (d, m) => { avisos++; console.log(`  aviso ${d}: ${m}`); };
const tex = (d, t) => { try { katex.renderToString(t, { throwOnError: true, strict: false }); } catch (e) { E(d, 'LaTeX: ' + e.message.slice(0, 160)); } };
const texto = (d, t) => { if (typeof t !== 'string' || !t.trim()) return E(d, 'texto vacío'); const p = t.split(/(?<!\\)\$/); if (p.length % 2 === 0) E(d, '$ sin cerrar: ' + t.slice(0, 60)); p.forEach((x, i) => i % 2 && tex(d, x)); if (/undefined|NaN|\[object/.test(t)) E(d, 'texto roto: ' + t.slice(0, 80)); };
for (const a of args) {
  const M = (await import(pathToFileURL(`${raiz}/contenido/${a}.js`))).default; console.log(`\n${a}: ${M.conceptos.length} conceptos, ${M.preguntas.length} preguntas, ${M.derivaciones.length} derivaciones, ${M.problemas.length} problemas`);
  const ids = new Set(M.conceptos.map(c => c.id)), vistos = new Set();
  const uno = (d, id) => { if (vistos.has(id)) E(d, 'id repetido'); vistos.add(id); };
  for (const c of M.conceptos) { const d = 'concepto ' + c.id; texto(d, c.titulo); texto(d, c.idea); if (!Array.isArray(c.teoria) || !c.teoria.length) E(d, 'sin teoría'); else c.teoria.forEach(t => texto(d, t)); (c.formulas || []).forEach(f => { tex(d, f.tex); texto(d, f.nombre); if (!['memoriza', 'deduce'].includes(f.modo)) E(d, 'modo ' + f.modo); }); c.trampa && texto(d, c.trampa); c.ejemplo && texto(d, c.ejemplo); if (!M.preguntas.some(p => p.concepto === c.id)) E(d, 'sin ninguna pregunta'); }
  for (const p of M.preguntas) { const d = 'pregunta ' + p.id; uno(d, p.id); if (!ids.has(p.concepto)) E(d, 'concepto ' + p.concepto); texto(d, p.enunciado); texto(d, p.porque); if (!(p.opciones?.length >= 2) || !(p.correcta in p.opciones)) E(d, 'opciones'); else p.opciones.forEach(o => texto(d, o)); if (new Set(p.opciones).size !== p.opciones.length) E(d, 'opciones repetidas'); const L = p.opciones.map(o => o.length), m = Math.max(...L.filter((_, i) => i !== p.correcta)); if (L[p.correcta] > 1.9 * m && L[p.correcta] > 45) A(d, 'la correcta canta por larga'); }
  for (const x of M.derivaciones) { const d = 'derivación ' + x.id; uno(d, x.id); if (!ids.has(x.concepto)) E(d, 'concepto ' + x.concepto); texto(d, x.pide); texto(d, x.cierre); if (!(x.pasos?.length >= 2)) E(d, 'pocos pasos'); x.pasos.forEach((p, i) => { const q = d + ' paso ' + (i + 1); texto(q, p.objetivo); tex(q, p.tex); texto(q, p.porque); if (!(p.falsos?.length >= 2)) E(q, 'faltan falsos'); p.falsos?.forEach(f => { tex(q, f.tex); texto(q, f.error); if (f.tex.replace(/\s/g, '') === p.tex.replace(/\s/g, '')) E(q, 'falso igual a la correcta'); }); }); }
  for (const x of M.problemas) {
    const d = 'problema ' + x.id; uno(d, x.id); for (const c of [].concat(x.concepto)) if (!ids.has(c)) E(d, 'concepto ' + c); texto(d, x.receta); texto(d, x.reconoce); const firmas = new Set();
    for (let k = -1; k < 200; k++) {
      let g; try { g = x.gen(k < 0 ? null : semilla(x.id + k)); } catch (e) { E(d, `gen semilla ${k}: ${e.message}`); break; }
      const antes = err; if (k < 3) { texto(d, g.enunciado); texto(d, g.cierre); g.datos.forEach(o => { tex(d, o.s); if (!Number.isFinite(o.v)) E(d, 'dato ' + o.s); }); }
      if (!g.pasos?.length) E(d, 'sin pasos');
      g.pasos.forEach(p => { const q = `${d}/${p.id}`; if (!Number.isFinite(p.valor)) return E(q, `valor ${p.valor} con semilla ${k}`); if (!(p.tol > 0) && !(p.tolAbs > 0)) E(q, 'sin tolerancia'); if (!corrige(p, p.valor).ok) E(q, 'no se acepta a sí misma'); (p.errores || []).forEach(e => { if (!Number.isFinite(e.valor)) E(q, 'error típico no finito, semilla ' + k); else if (k < 0 && corrige(p, e.valor).ok) A(q, `el error típico ${n(e.valor)} cae dentro de la tolerancia de ${n(p.valor)}`); }); if (k < 3) { texto(q, p.pide); tex(q, p.s); tex(q, p.formula); texto(q, p.porque); texto(q, p.pista); if (!(p.falsos?.length >= 2)) E(q, 'faltan falsos'); p.falsos?.forEach(f => { tex(q, f.tex); texto(q, f.error); }); if (/NaN|undefined/.test(JSON.stringify(p))) E(q, 'texto roto'); } });
      firmas.add(g.pasos.map(p => n(p.valor, 3)).join('|')); if (err > antes) break;
      if (k < 0 && ver) console.log(`  ${x.id}: ` + g.pasos.map(p => `${p.id}=${n(p.valor)} ${p.u}`).join('  '));
    }
    if (firmas.size < 15 && !x.fijo) A(d, `solo ${firmas.size} variantes`);
  }
}
console.log(`\n${err} errores, ${avisos} avisos`); process.exit(err ? 1 : 0);
