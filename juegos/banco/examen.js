// Simulacro: un P2 completo de tres horas, con enunciados como los de verdad.
import { el, md, tex } from '../../nucleo/interfaz.js'; import * as E from '../../nucleo/estudio.js'; import * as S from '../../nucleo/sonido.js'; import { n, lee, corrige, semilla } from '../../nucleo/util.js'; import { FINALES } from './finales.js'; import { compara, verLinea, diagrama } from './boli.js';
const $ = document.querySelector.bind(document); let ESC, X, pon, limpia, linea, nodos, pie, boton; const de = (tipo, t) => [...X.porId.values()].filter(x => x.tipo === tipo && (!t || x.tema === t));
function hoja(titulo, origen, cuerpo, datos = []) {
  const ol = el('ol'), d = el('div', {}, el('h1', { html: md(titulo) }), origen ? el('p', { class: 'or' }, origen) : null, el('div', { html: cuerpo }), datos.length ? el('dl', { html: datos.map(x => `<dt>${tex(x.s)}</dt><dd>${n(x.v, 5)} ${x.u === '-' ? '' : x.u}${x.n ? `, ${md(x.n.toLowerCase()[0] === x.n[0] ? x.n : x.n[0].toLowerCase() + x.n.slice(1))}` : ''}</dd>`).join('') }) : null, ol);
  pon('hoja', el('aside', { class: 'hoja boli', 'aria-label': 'Enunciado' }, d)); S.carta();
}
/** Los resultados finales, y nada más: el método es cosa tuya. */
function entrega(P) {
  return new Promise(ok => { const ins = P.map(p => el('input', { inputmode: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': p.pide, onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') { const k = ins.indexOf(e.target); ins[k + 1] ? ins[k + 1].focus() : ok(ins.map(i => lee(i.value))); } } })); nodos.hoja.querySelector('ol').replaceChildren(...P.map((p, k) => el('li', {}, el('label', {}, el('span', { html: md(p.pide) }), el('span', { class: 'ent' }, el('i', { html: tex(p.s) + ' =' }), ins[k], el('i', {}, p.u === '-' ? '' : p.u)))))); if (globalThis.J) J.ex = { P, ins }; pie(boton('Entregar', () => ok(ins.map(i => lee(i.value))), 'si')); ins[0].focus({ preventScroll: true }); });
}
/* 5 cuestiones de 8 puntos y 2 problemas de 30, como el P2. Sin pistas ni corrección hasta el final. */
export async function simulacro(H) {
  ({ ESC, X, pon, limpia, linea, nodos, pie, boton } = H); let vivo = true; const { barra, portada, salva, guardado } = H; H.corta(() => vivo = false);
  S.despierta(); limpia('titulo', 'fin', 'hoja'); ESC.plano('practica'); barra(true); const t0 = Date.now(), DUR = 3 * 36e5, rl = setInterval(() => { if (!vivo) return clearInterval(rl); const q = Math.max(0, DUR - (Date.now() - t0)), e = $('.tiempo'); if (e) e.textContent = `${q / 36e5 | 0}:${String((q / 6e4 | 0) % 60).padStart(2, '0')}:${String((q / 1e3 | 0) % 60).padStart(2, '0')}`; }, 500);
  const des = l => E.elige(l, 1)[0], ex = l => { const q = l.filter(x => /^P2/.test(x.item.origen || '')); return q.length ? q : l; }, T = id => X.tema(id), corto = id => [...de('problema', T(id)).filter(x => x.item.gen(null).pasos.length <= 4), ...de('derivacion', T(id)).filter(x => x.item.pasos.length <= 5)];
  const largo = ex([...de('problema', T('gases')), ...de('derivacion', T('gases')).filter(x => x.item.pasos.length >= 4)]); const plan = [...['vc', 'brayton', 'mezclas', 'humedo', 'fases'].map(t => ({ it: des(corto(t).length ? corto(t) : de('problema', T(t))), peso: 8 })), { it: des(largo), peso: 30 }, { it: des(ex(de('problema', T('fases')).filter(x => x.item.gen(null).pasos.length >= 5))), peso: 30 }]; const acta = [];
  linea('Hazlo en papel. Aquí solo entregas los resultados.');
  for (const [k, { it, peso }] of plan.entries()) {
    if (!vivo) return; const x = it.item, nom = k < 5 ? `Cuestión ${k + 1}` : `Problema ${k - 4}`, a = { nom, x: it, t: x.titulo, peso };
    if (it.tipo === 'problema') { const g = x.gen(semilla(Date.now() + k)), F = FINALES[it.clave].map(id => g.pasos.find(p => p.id === id)); hoja(nom, `${peso} puntos de 100`, `<p>${md(g.enunciado)}</p>`); if (it.tema.id === 'fases') nodos.hoja.querySelector('ol').before(el('div', { class: 'uti' }, el('button', { onclick: () => diagrama() }, 'Diagrama p-h'))); const v = await entrega(F); if (!vivo) return; a.g = g; a.res = F.map((p, i) => ({ p, v: v[i], ok: Number.isFinite(v[i]) && corrige(p, v[i]).ok })); }
    else { hoja(nom, `${peso} puntos de 100`, `<p>${md(x.pide)}</p>`); await new Promise(ok => { if (globalThis.J) J.ex = { sigue: ok }; pie(boton('Hecha en papel', ok, 'si')); }); if (!vivo) return; }
    linea(null); acta.push(a);
  }
  // Corrección: lo que cuadra puntúa entero; lo demás lo comparas con tu hoja, paso a paso, como haría quien corrige.
  const uso = Math.round((Date.now() - t0) / 6e4); clearInterval(rl); document.querySelector('.tiempo')?.remove();
  for (const a of acta) {
    const x = a.x.item, P = a.x.tipo === 'problema' ? a.g.pasos : x.pasos, tot = P.length; if (a.res?.every(r => r.ok)) { a.pts = a.peso; E.registra(a.x.clave, 1); continue; }
    hoja(`Corrección. ${a.nom}`, x.titulo, `<p>${md(a.g ? a.g.enunciado : x.pide)}</p>${a.res ? `<p>${a.res.map(r => `${tex(r.p.s)}: ${Number.isFinite(r.v) ? n(r.v) : 'en blanco'}${r.ok ? ', bien' : ', mal'}`).join('. ')}.</p>` : ''}`); linea('Compara tu hoja con la solución y marca lo que tenías bien.');
    const b = await compara(nodos.hoja.querySelector('ol'), P, a.g ? p => `<span>${md(p.pide)}</span><div class="res">${tex(p.formula)}<br>${tex(p.s)} = <b>${n(p.valor)}</b> ${p.u === '-' ? '' : p.u}</div>` : verLinea, pie, boton); if (!vivo) return; a.pts = a.peso * b / tot; a.det = `${b} de ${tot} pasos`; E.registra(a.x.clave, b === tot ? 1 : b / tot >= 0.6 ? 0.5 : 0);
  }
  linea(null);
  if (!vivo) return; const nota = acta.reduce((s, a) => s + a.pts, 0) / 10, g = guardado(); salva({ juicios: [...(g.juicios || []), { nota, t: Date.now() }].slice(-20) }); limpia('hoja'); barra();
  pon('fin', el('section', { class: 'fin' }, el('h1', {}, `Nota: ${n(Math.round(nota * 10) / 10, 3)}`), el('p', {}, `Has tardado ${uso} minutos en hacerlo.`), el('ul', {}, acta.map(a => el('li', { html: `<b>${a.nom}</b>, ${md(a.t)}: ${n(Math.round(a.pts * 10) / 10, 3)} de ${a.peso}${a.det ? ` (${a.det})` : ''}` }))), el('button', { class: 'pb si', onclick: () => portada() }, 'Volver')));
}
