// Valida historia/termo.js: campos, textos, coordenadas, fórmulas e imágenes. Uso: node historia/comprueba.mjs
import { readFileSync, statSync, existsSync } from 'node:fs';
import docs from './termo.js';
const raiz = new URL('../', import.meta.url), fallos = [], mal = (id, m) => fallos.push(`${id}: ${m}`);
const TEMAS = ['vc', 'brayton', 'gases', 'mezclas', 'humedo', 'fases'];
let katex = null; try { katex = (await import(new URL('vendor/katex/katex.mjs', raiz))).default; } catch { console.log('Aviso: sin KaTeX, no compruebo las fórmulas'); }
// Tamaño de un webp leyendo la cabecera (VP8, VP8L o VP8X).
function tam(ruta) {
  const b = readFileSync(ruta); if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const t = b.toString('latin1', 12, 16);
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}
const texto = (id, campo, v) => {
  if (typeof v !== 'string' || !v.trim()) return mal(id, `falta ${campo}`);
  if ((v.match(/\$/g) || []).length % 2) mal(id, `$ sin cerrar en ${campo}`);
  if (katex) for (const m of v.matchAll(/\$([^$]+)\$/g)) try { katex.renderToString(m[1], { throwOnError: true, strict: 'ignore' }); } catch (e) { mal(id, `fórmula rota en ${campo}: ${e.message}`); }
};
const vistos = new Set();
for (const d of docs) {
  const id = d.id || '(sin id)'; if (vistos.has(id)) mal(id, 'id repetido'); vistos.add(id);
  for (const c of ['titulo', 'autor', 'fecha', 'lugar', 'gancho', 'relato', 'comoSalio', 'licencia', 'credito']) texto(id, c, d[c]);
  if (!Array.isArray(d.tema) || !d.tema.length || d.tema.some(t => !TEMAS.includes(t))) mal(id, 'tema');
  if (typeof d.manuscrito !== 'boolean') mal(id, 'manuscrito');
  for (const c of ['relato', 'comoSalio']) { const n = (d[c] || '').replace(/\$[^$]+\$/g, 'x').split(/\s+/).length; if (n < 25 || n > 75) mal(id, `${c} de ${n} palabras`); }
  if (!/\$[^$]+\$\.?$/.test(d.comoSalio || '')) mal(id, 'comoSalio no acaba en fórmula');
  if (!(d.detalles?.length >= 2 && d.detalles.length <= 4)) mal(id, 'número de detalles');
  d.detalles?.forEach((q, i) => { for (const c of ['que', 'dice', 'sirve']) texto(id, `detalle ${i} ${c}`, q[c]); if (![q.x, q.y, q.r].every(v => v > 0 && v < 1)) mal(id, `coordenadas del detalle ${i}`); });
  if (d.cita !== null) for (const c of ['original', 'traduccion', 'fuente']) texto(id, `cita.${c}`, d.cita?.[c]);
  if (!d.fuentes?.length || d.fuentes.some(x => !x.texto || !/^https:\/\//.test(x.url))) mal(id, 'fuentes');
  if (!/^https:\/\//.test(d.archivo || '')) mal(id, 'archivo');
  for (const [c, max, peso] of [['img', 2000, 6e5], ['mini', 480, 1e5]]) {
    const u = new URL(d[c] || '?', raiz); if (!d[c] || !existsSync(u)) { mal(id, `no existe ${c}`); continue; }
    const t = tam(u); if (!t) { mal(id, `${c} no es webp`); continue; }
    if (Math.max(...t) !== max) mal(id, `${c} mide ${t}`); if (statSync(u).size > peso) mal(id, `${c} pesa ${statSync(u).size}`);
    if (c === 'img' && (t[0] !== d.ancho || t[1] !== d.alto)) mal(id, `ancho/alto dice ${d.ancho}x${d.alto} y es ${t}`);
  }
}
console.log(TEMAS.map(t => `${t} ${docs.filter(d => d.tema.includes(t)).length}`).join(', '));
console.log(`${docs.length} documentos, ${docs.filter(d => d.manuscrito).length} manuscritos, ${docs.reduce((s, d) => s + d.detalles.length, 0)} detalles`);
if (fallos.length) { console.error(fallos.join('\n')); process.exit(1); } console.log('Todo bien');
