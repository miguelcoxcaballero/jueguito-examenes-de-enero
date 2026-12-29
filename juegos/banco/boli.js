// Problemas y demostraciones en papel. Aquí no se elige ni se ajusta nada: se calcula en una hoja y se entregan los resultados.
import { el, md, tex, panel, cuaderno } from '../../nucleo/interfaz.js'; import * as E from '../../nucleo/estudio.js'; import * as S from '../../nucleo/sonido.js'; import { n, nt, lee, corrige, semilla, baraja } from '../../nucleo/util.js';
import { FINALES } from './finales.js'; import { APARATOS } from './rondas.js'; import { libretaFormulas } from '../../nucleo/formulas.js';
const TOPE = Date.parse('2027-01-11T08:00:00+01:00'), PESO = { gases: 2, fases: 2.4, vc: 1, brayton: 1, mezclas: 1, humedo: 1 }, uni = u => u === '-' ? '' : u, P2 = x => /^P2/.test(x.item.origen || '');
export const dias = () => Math.max(0, Math.ceil((TOPE - Date.now()) / 864e5)), hoy = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** Minutos que tendrías en el examen: 3 horas para 100 puntos. */
export const minutos = x => x.tipo === 'derivacion' ? (x.item.pasos.length <= 5 ? 14 : 30) : (x.np ??= x.item.gen(null).pasos.length) <= 4 ? 14 : x.np <= 6 ? 25 : 45;
export const largo = m => m < 60 ? `${m} min` : `${n(Math.round(m / 30) / 2, 2)} h`;

/* ---- Qué toca hoy ---- */
/** Cinco ejercicios de temas distintos, mezclados. Pesan más los temas que más caen, lo fallado y lo que ha salido en exámenes. */
export function planea(X, mano = {}, cuantos = 5, vale = () => true) {
  const todo = [...X.porId.values()].filter(x => (x.tipo === 'problema' || x.tipo === 'derivacion') && vale(x)), l = [], usa = {}, nota = x => E.urgencia(x.clave) + (P2(x) ? 2 : 0) + PESO[x.tema.id] - (usa[x.tema.id] || 0) * 3 - ((mano[x.tema.id] ?? 2) === 2 ? (x.item.nivel - 1) * 1.6 : 0) + Math.random() * 2;
  const mete = f => { const c = todo.filter(x => !l.includes(x) && f(x)).map(x => [nota(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1]; if (c) { l.push(c); usa[c.tema.id] = (usa[c.tema.id] || 0) + 1; } };
  mete(x => x.tema.id === 'fases' && x.tipo === 'problema'); mete(x => x.tema.id === 'gases' && x.tipo === 'derivacion'); for (let q = 0; l.length < cuantos && q < 20; q++) mete(x => x.tipo === 'problema' || l.filter(y => y.tipo === 'derivacion').length < 2);
  for (let k = 0; k < 40; k++) { const o = baraja(Math.random, l); if (o.every((x, i) => !i || x.tema !== o[i - 1].tema)) return o.map(x => x.clave); } return l.map(x => x.clave);
}

/* ---- Solución escrita ---- */
const cuenta = p => `${tex(p.formula)}<br>${tex(p.s)} = <b>${n(p.valor)}</b> ${uni(p.u)}`;
const resuelto = p => `<b>${md(p.pide)}</b><div class="res">${cuenta(p)}</div><p>${md(p.porque)}</p>`;
/** Comparas tu hoja con la solución línea a línea. Devuelve cuántas tenías. */
export function compara(ol, pasos, ver, pie, boton) {
  return new Promise(ok => { let i = 0, bien = 0; const sale = () => { const p = pasos[i]; if (!p) { pie(); return ok(bien); } const li = el('li', { html: ver(p) }); ol.append(li); li.scrollIntoView({ block: 'nearest' }); const pon = v => { bien += v; li.className = v ? 'bien' : 'mal'; if (!v) li.append(el('p', { html: md(p.porque) })); i++; sale(); }; pie(boton('La tengo', () => pon(1), 'si'), boton('No la tengo', () => pon(0))); }; sale(); });
}
export const verLinea = p => `<span>${md(p.objetivo)}</span><div class="res">${tex(p.tex, true)}</div>`;

/** Diagrama p-h para leer a ojo, como el que dan en papel. */
export async function diagrama() {
  const D = await import('../estacion/diagrama.js'), c = el('canvas', { width: 2800, height: 1900 }), v = el('i', { class: 'cv' }), h = el('i', { class: 'ch' }), m = el('div', { class: 'phg' }, c, v, h); await document.fonts.load('600 20px Archivo'); D.pintaDiagrama(c.getContext('2d'), 2800, 1900);
  m.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); v.style.left = e.clientX - r.left + 'px'; h.style.top = e.clientY - r.top + 'px'; }); panel('Diagrama p-h del R1234yf', el('div', { class: 'phs' }, m), { clase: 'ancho' });
}

export function creaBoli(H) {
  const { ESC, X, pon, limpia, linea, pie, boton, entra, salva, guardado, tablas, nodos } = H, APA = {}; for (const A of APARATOS) APA[A.tema] ||= A;
  const mano = t => guardado().mano?.[t] ?? 2, ponMano = (t, v) => salva({ mano: { ...guardado().mano, [t]: Math.max(0, Math.min(2, v)) } });
  const cabeza = (o, x, t0) => { const r = el('span', { class: 'reloj' }), pinta = () => { if (!r.isConnected && r.dataset.ya) return clearInterval(k); r.dataset.ya = 1; r.textContent = `${Math.floor((Date.now() - t0) / 6e4)} min de ${minutos(x)}`; }, k = setInterval(pinta, 5000); setTimeout(pinta); return el('div', { class: 'cab' }, el('span', {}, o.n ? `${o.i + 1} de ${o.n}` : ''), r); };
  const utiles = (x, alMirar) => el('div', { class: 'uti' }, x.tema.id === 'fases' ? el('button', { onclick: () => diagrama() }, 'Diagrama p-h') : null, x.tema.id === 'fases' ? el('button', { onclick: () => panel('Tablas', tablas(), { clase: 'ancho' }) }, 'Tablas') : null, el('button', { onclick: () => libretaFormulas(X) }, 'Mis fórmulas'), H.explica ? el('button', { onclick: () => { alMirar(); H.explica(`${x.tema.id}/${[].concat(x.item.concepto)[0]}`); } }, 'Que me lo expliquen') : null, el('button', { onclick: () => { alMirar(); cuaderno(X, { concepto: `${x.tema.id}/${[].concat(x.item.concepto)[0]}` }); } }, 'Teoría'));
  const monta = async x => { const A = APA[x.tema.id] || APARATOS[0], R = A.rondas[0]; await ESC.muestra(A.id, R.gen(semilla(x.clave)), R); };

  /** o: { i, n } sitio en la tanda. Devuelve cuando se pide el siguiente. */
  async function problema(x, o = {}, sem = Date.now(), ayuda = o.ayuda ?? mano(x.tema.id)) {
    const t = entra('boli'), vivo = () => H.turno() === t, p = x.item, g = p.gen(semilla(sem)), P = g.pasos, fin = FINALES[x.clave] || [P.at(-1).id], t0 = Date.now(); let modo = ayuda, miro = false, dados = 0, fallos = 0, sigue; const acaba = new Promise(ok => sigue = ok);
    const dado = P.map((_, i) => ayuda === 2 && i < Math.min(P.length - 1, Math.round(P.length * 0.6))), bien = P.map(() => false), veces = P.map(() => 0), val = {}; let malos = {}; linea(null); monta(x);
    const cuerpo = el('div'), hoja = el('div', {}, cabeza(o, x, t0), el('div', { class: 'enu', html: `<p>${md(g.enunciado)}</p>` }), utiles(x, () => miro = true), cuerpo); pon('hoja', el('aside', { class: 'hoja boli', 'aria-label': 'Problema' }, hoja)); hoja.scrollTop = 0;
    const casilla = i => { const q = P[i], inp = el('input', { inputmode: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': q.pide, value: val[i] ?? '', oninput: e => { val[i] = e.target.value; e.target.classList.remove('mal'); }, onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') { const l = [...cuerpo.querySelectorAll('input')], k = l.indexOf(e.target); l[k + 1] ? l[k + 1].focus() : corrigeTodo(); } } }); return el('li', { class: bien[i] ? 'bien' : malos[i] ? 'mal' : '' }, el('label', {}, el('span', { html: md(q.pide) }), el('span', { class: 'ent' }, el('i', { html: tex(q.s) + ' =' }), bien[i] ? el('b', {}, val[i]) : inp, el('i', {}, uni(q.u)))), malos[i] ? el('p', { class: 'aviso', html: md(malos[i]) }) : null); };
    const pinta = () => { const l = modo ? P.map((_, i) => i) : fin.map(id => P.findIndex(q => q.id === id)); cuerpo.replaceChildren(el('h2', {}, modo === 2 && ayuda === 2 ? 'Los primeros pasos están hechos. Termínalo tú.' : modo ? 'Resultado de cada paso' : 'Resultados'), el('ol', {}, l.map(i => dado[i] ? el('li', { class: 'dado', html: resuelto(P[i]) }) : casilla(i))));
      pie(boton('Corregir', corrigeTodo, 'si'), !modo && fallos ? boton('Buscar el fallo por pasos', () => { modo = 1; malos = {}; pinta(); linea('Escribe lo que te ha salido en cada paso. Se marca el primero que esté mal.'); }) : null, !fallos && ayuda ? boton('Hacerlo sin ayuda', () => reinicia(0)) : null, !fallos && ayuda < 2 ? boton('Más ayuda', () => reinicia(ayuda + 1)) : null); };
    const reinicia = a => { problema(x, o, sem, a).then(sigue); };
    const corrigeTodo = () => { const l = modo ? P.map((_, i) => i).filter(i => !dado[i]) : fin.map(id => P.findIndex(q => q.id === id)); malos = {}; const vacio = l.find(i => !bien[i] && !String(val[i] ?? '').trim());
      if (!modo) { if (vacio != null) return linea('Faltan resultados por escribir.'); for (const i of l) if (!bien[i]) { bien[i] = corrige(P[i], lee(val[i])).ok; if (!bien[i]) malos[i] = 'No coincide.'; } if (!Object.keys(malos).length) return termina(); fallos++; S.fallo(); linea(null); pinta(); return linea('Hay resultados mal. Repasa tu hoja antes de mirar los pasos.'); }
      for (const i of l) { if (bien[i]) continue; if (!String(val[i] ?? '').trim()) { pinta(); return linea(`Falta: ${P[i].pide}.`); } const c = corrige(P[i], lee(val[i])); if (c.ok) { bien[i] = true; continue; } fallos++; veces[i]++; S.fallo(); apunta(x, P[i], c, val[i]); if (veces[i] >= 3) { dado[i] = true; dados++; pinta(); return linea('Ese paso ya está resuelto en la hoja. Sigue tú desde ahí.'); } malos[i] = c.msg + (veces[i] === 2 ? ' ' + P[i].pista : ''); pinta(); cuerpo.querySelector('li.mal')?.scrollIntoView({ block: 'nearest' }); return linea('El primer fallo está marcado. Los pasos de después dependen de él.'); }
      termina(); };
    const termina = () => { S.acierto(); const limpio = !fallos && !miro, q = dados ? 0 : limpio && ayuda === 0 ? 1 : 0.5; E.registra(x.clave, q); const T = x.tema.id; if (limpio && ayuda) ponMano(T, ayuda - 1); else if (dados > 1 || (fallos > 3 && ayuda === 0)) ponMano(T, mano(T) + 1); const min = Math.max(1, Math.round((Date.now() - t0) / 6e4)); salva({ hechos: [...(guardado().hechos || []), { c: x.clave, q, a: ayuda, m: min, t: Date.now() }].slice(-400) });
      linea(q === 1 ? `Bien y sin ayuda, en ${min} min.` : dados ? 'Terminado, con pasos hechos por la solución. Te volverá a salir pronto con otros números.' : ayuda && limpio ? 'Bien. El siguiente de este tema tendrá menos ayuda.' : 'Terminado. Te volverá a salir con otros números.');
      cuerpo.replaceChildren(el('h2', {}, `${p.titulo}`), el('p', { class: 'or', html: md([p.receta, p.origen].filter(Boolean).join('. ')) }), p.reconoce ? el('p', { html: '<b>Cómo reconocerlo.</b> ' + md(p.reconoce) }) : null, el('ol', {}, P.map(s => el('li', { html: resuelto(s) }))), el('p', { html: md(g.cierre || '') })); cuerpo.scrollIntoView({ block: 'start' }); pie(boton(o.n && o.i + 1 >= o.n ? 'Terminar' : o.n ? 'Siguiente' : o.unico ? 'Seguir' : 'Volver', () => sigue(true), 'si'), boton('Repetir con otros números', () => problema(x, o, Date.now(), 0).then(sigue))); };
    if (globalThis.J) Object.assign(J, { bol: { x, g, P, fin, val, dado, corrige: corrigeTodo, pinta, get modo() { return modo; } } }); pinta(); cuerpo.querySelector('input')?.focus({ preventScroll: true }); return acaba;
  }

  async function demostracion(x, o = {}) {
    const t = entra('boli'), p = x.item, t0 = Date.now(); let pistas = 0, sigue; const acaba = new Promise(ok => sigue = ok); linea(null); monta(x);
    const ol = el('ol'), hoja = el('div', {}, cabeza(o, x, t0), el('div', { class: 'enu', html: `<p>${md(p.pide)}</p>` }), utiles(x, () => pistas++), ol); pon('hoja', el('aside', { class: 'hoja boli', 'aria-label': 'Demostración' }, hoja));
    const espera = () => pie(boton('Ya está, comparar', corre, 'si'), pistas < p.pasos.length ? boton('Pista', () => { ol.append(el('li', { class: 'pis', html: md(p.pasos[pistas]?.objetivo || '') })); pistas++; espera(); }) : null);
    const corre = async () => { ol.replaceChildren(); linea('Compara tu hoja línea a línea. Vale igual si has llegado por otro camino correcto.'); const b = await compara(ol, p.pasos, verLinea, pie, boton); if (H.turno() !== t) return; const q = b === p.pasos.length ? (pistas ? 0.5 : 1) : b / p.pasos.length >= 0.7 ? 0.5 : 0; E.registra(x.clave, q); salva({ hechos: [...(guardado().hechos || []), { c: x.clave, q, a: pistas ? 1 : 0, m: Math.round((Date.now() - t0) / 6e4), t: Date.now() }].slice(-400) }); linea(b === p.pasos.length ? 'Completa.' : `Tenías ${b} de ${p.pasos.length} líneas. Te volverá a salir.`); ol.after(el('p', { html: `<b>${md(p.titulo)}.</b> ${md(p.cierre || '')}` }), el('p', { class: 'or' }, p.origen || '')); pie(boton(o.n && o.i + 1 >= o.n ? 'Terminar' : o.n ? 'Siguiente' : o.unico ? 'Seguir' : 'Volver', () => sigue(true), 'si')); };
    if (globalThis.J) J.bol = { x, corre }; espera(); linea('Hazla entera en papel antes de comparar.'); return acaba;
  }
  const apunta = (x, q, c, v) => { const l = guardado().fallos || []; salva({ fallos: [...l.filter(f => !(f.c === x.clave && f.p === q.id)), { c: x.clave, p: q.id, d: q.pide, m: c.msg, v: String(v), t: Date.now() }].slice(-120) }); };
  /** Lees el enunciado y decides cómo se ataca. No se calcula. */
  async function tipos() {
    const t = entra('boli'), l = baraja(Math.random, [...X.porId.values()].filter(x => x.tipo === 'problema' && x.item.receta)), todas = [...new Set(l.map(x => x.item.receta))]; let bien = 0; const N = 8;
    for (let k = 0; k < N; k++) { const x = l[k], g = x.item.gen(semilla(Date.now() + k)), cerca = baraja(Math.random, [...new Set(l.filter(y => y.tema === x.tema && y.item.receta !== x.item.receta).map(y => y.item.receta))]).slice(0, 2), lejos = baraja(Math.random, todas.filter(r => r !== x.item.receta && !cerca.includes(r))).slice(0, 3 - cerca.length), ops = baraja(Math.random, [x.item.receta, ...cerca, ...lejos]); linea(null); monta(x);
      const elige = await new Promise(ok => { pon('hoja', el('aside', { class: 'hoja boli' }, el('div', {}, el('div', { class: 'cab' }, el('span', {}, `${k + 1} de ${N}`)), el('div', { class: 'enu', html: `<p>${md(g.enunciado)}</p>` }), el('h2', {}, '¿Qué tipo de problema es?'), el('div', { class: 'ops' }, ops.map(r => el('button', { html: md(r), onclick: e => { if (e.currentTarget.parentNode.dataset.ya) return; e.currentTarget.parentNode.dataset.ya = 1; [...e.currentTarget.parentNode.children].forEach((b, i) => { b.className = ops[i] === x.item.receta ? 'bien' : ops[i] === r ? 'mal' : ''; }); ok(r === x.item.receta); } })))))); pie(); }); if (H.turno() !== t) return; bien += elige; elige ? S.acierto() : S.fallo();
      nodos.hoja.firstChild.append(el('p', { html: '<b>Cómo reconocerlo.</b> ' + md(x.item.reconoce || '') }), el('p', { html: '<b>Orden.</b> ' + g.pasos.map(p => md(p.pide)).join(', luego ') + '.' })); await new Promise(ok => pie(boton('Siguiente', ok, 'si'), boton('Resolverlo entero', () => problema(x).then(() => H.portada())))); if (H.turno() !== t) return; }
    pie(boton('Volver', () => H.portada(), 'si')); linea(`${bien} de ${N}.`);
  }
  /** Preguntas cortas, de ocho en ocho. */
  async function preguntas(l) {
    const t = entra('boli'), L = [...l].sort((a, b) => E.urgencia(b.clave) - E.urgencia(a.clave)).slice(0, 8); let bien = 0; linea(null); if (L[0]) monta(L[0]);
    for (const [k, x] of L.entries()) { const p = x.item, ops = baraja(Math.random, p.opciones.map((texto, i) => ({ texto, ok: i === p.correcta }))); pie(); const ok = await new Promise(ok => pon('hoja', el('aside', { class: 'hoja boli' }, el('div', {}, el('div', { class: 'cab' }, el('span', {}, `${k + 1} de ${L.length}`)), el('div', { class: 'enu', html: `<p>${md(p.enunciado)}</p>` }), el('div', { class: 'ops' }, ops.map(o => el('button', { html: md(o.texto), onclick: e => { const c = e.currentTarget.parentNode; if (c.dataset.ya) return; c.dataset.ya = 1; [...c.children].forEach((b, i) => { b.className = ops[i].ok ? 'bien' : ops[i] === o ? 'mal' : ''; }); ok(o.ok); } }))))))); if (H.turno() !== t) return; bien += ok; E.registra(x.clave, ok ? 1 : 0); ok ? S.acierto() : S.fallo(); nodos.hoja.firstChild.append(el('p', { html: md(p.porque) })); await new Promise(ok => pie(boton('Siguiente', ok, 'si'))); if (H.turno() !== t) return; }
    linea(`${bien} de ${L.length}.`); pie(boton('Volver', () => H.portada(), 'si'));
  }
  const haz = (x, o) => x.tipo === 'problema' ? problema(x, o) : demostracion(x, o);
  const dia = nueva => { const d = guardado().dia; if (!nueva && d?.f === hoy() && d.l.every(c => X.porId.has(c))) return d; const v = { f: hoy(), l: planea(X, guardado().mano), i: 0 }; salva({ dia: v }); return v; };
  async function tanda(nueva) { let d = dia(nueva || dia().i >= dia().l.length); for (let i = d.i; i < d.l.length; i++) { const ok = await haz(X.porId.get(d.l[i]), { i, n: d.l.length }); if (!ok) return; salva({ dia: { ...d, i: i + 1 } }); d = dia(); } H.portada(); }
  return { problema, demostracion, haz, tanda, dia, tipos, preguntas };
}
