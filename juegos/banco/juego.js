// Banco de pruebas: siete máquinas. Lees sus instrumentos, giras la rueda, pruebas y miras qué hacen.
import '../../nucleo/version.js'; import { creaEscena } from './escena.js'; import { APARATOS, ABRE, INICIO, juzga } from './rondas.js'; import { CUENTA } from './solucion.js'; import { simulacro } from './examen.js'; import { creaBoli, dias, minutos, largo } from './boli.js'; import { creaCuaderno, notaHTML } from './cuaderno.js'; import { libretaFormulas } from '../../nucleo/formulas.js';
import { cargaExamen } from '../../nucleo/contenido.js'; import * as G from '../../nucleo/guardado.js'; import * as E from '../../nucleo/estudio.js'; import { documentos, hallado, abreDocumento } from '../../nucleo/manuscritos.js';
import { el, md, tex, panel, cuaderno, calculadora, ajustes, cuenta, hayPanel } from '../../nucleo/interfaz.js'; import { FLUIDOS, info, satT, satP, vapTp, vapPs } from '../../nucleo/fluidos.js';
import { n, lee, semilla, baraja } from '../../nucleo/util.js'; import * as S from '../../nucleo/sonido.js';
const ui = document.querySelector('#ui'), nodos = {}; let ESC, X, BOL, turno = 0, ya = null, sitio = 'portada';
const TODAS = Object.fromEntries(APARATOS.flatMap(A => A.rondas.map(R => [`${A.id}/${R.id}`, { A, R }]))), clave = id => 'mesa/' + id, sabe = id => E.nivel(clave(id)) > 0;
const guardado = () => { const g = G.juego('banco'); return g && !g.borrado ? g : {}; }, salva = x => G.guardaJuego('banco', { ...guardado(), ...x });
const pon = (k, e) => { nodos[k]?.remove(); nodos[k] = e; if (e) ui.append(e); return e; }, limpia = (...k) => k.forEach(x => pon(x, null)), espera = ms => new Promise(ok => setTimeout(ok, ESC.rapido ? 20 : ms));
const linea = t => { const v = nodos.linea?.dataset.t; if (v === t) return; pon('linea', t ? el('p', { class: 'linea', role: 'status', 'data-t': t, html: md(t) }) : null); };
const boton = (t, f, c = '') => el('button', { class: 'pb ' + c, type: 'button', onclick: f }, t), pie = (...h) => pon('pie', h.length ? el('div', { class: 'pie' }, h) : null);
function barra(examen) {
  const b = (t, f) => el('button', { onclick: f }, t), en = sitio !== 'portada';
  document.body.dataset.sitio = sitio; pon('barra', el('nav', { class: 'barra' }, sitio === 'maquina' ? b('Volver', () => mesa()) : en ? b('Salir', () => portada()) : el('a', { href: '../../index.html' }, 'Otros juegos'), el('span', { class: 'hueco' }), examen ? el('span', { class: 'tiempo' }) : null, en && !examen ? b('Cuaderno', () => abreCuaderno()) : null, en ? b('Calculadora', () => calculadora()) : null, b('Ajustes', () => ajustes()), cuenta()));
}
addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) || hayPanel() || document.querySelector('.mvis') || e.ctrlKey || e.metaKey || sitio === 'portada') return; const q = e.key.toLowerCase(); if (q === 'f' && X && sitio !== 'examen') { e.preventDefault(); return libretaFormulas(X); } if (q === 'q' && sitio !== 'examen') abreCuaderno(); if (q === 'c') { e.preventDefault(); calculadora(); } if (!ya) return; const p = ya.R.mando.paso * (e.shiftKey ? 10 : 1); if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); ESC.mando.fija(ESC.mando.x + p); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); ESC.mando.fija(ESC.mando.x - p); } });

let CUA; const tablas = () => CUA.tablas(), abreCuaderno = h => CUA.abreCuaderno(h), toca = l => CUA.toca(l);

const vistas = () => { const v = new Set(INICIO); for (const id of Object.keys(ABRE)) if (sabe(id)) { v.add(id); ABRE[id].forEach(x => v.add(x)); } return [...v]; };

/* ---- El banco: elegir máquina ---- */
function mesa() {
  const t = ++turno; ya = null; sitio = 'mesa'; limpia('titulo', 'pie', 'fin', 'hoja', 'cifra', 'pide', 'teclas'); ESC.recoge(); ESC.folio(null); ESC.quitaAparato(); ESC.plano('mesa'); barra(); S.despierta();
  // Una ronda por máquina. Primero las que no has resuelto, después repasos con otros números.
  const v = vistas(), a = new Set(), una = l => l.filter(id => !a.has(TODAS[id].A.id) && a.add(TODAS[id].A.id)), l = [...una(v.filter(id => !sabe(id))), ...una(v.filter(id => sabe(id) && !TODAS[id].R.vivo && E.urgencia(clave(id)) > 4))].slice(0, 4), total = Object.keys(TODAS).length, base = `Elige una máquina. ${Object.keys(TODAS).filter(sabe).length} de ${total} pruebas resueltas.`;
  if (!l.length) linea('No queda nada pendiente hoy. En el cuaderno tienes preguntas y demostraciones.'); else linea(base);
  const pasa = i => linea(l[i] ? TODAS[l[i]].R.rareza + (sabe(l[i]) ? ' (Repaso, con otros números.)' : '') : base), coge = i => t === turno && juega(l[i]);
  ESC.expone(l.map(id => ({ id: TODAS[id].A.id, nombre: TODAS[id].A.nombre, R: TODAS[id].R, st: TODAS[id].R.gen(semilla(id)) })), pasa, coge);
  pon('teclas', el('div', { class: 'oculto' }, l.map((id, i) => el('button', { onclick: () => coge(i), onfocus: () => { ESC.senala(i); pasa(i); }, onblur: () => ESC.senala(-1) }, `${TODAS[id].A.nombre}. ${TODAS[id].R.rareza}`))));
  const temas = new Set(Object.keys(TODAS).filter(sabe).map(id => TODAS[id].A.tema)), doc = documentos().find(d => !hallado(d.id) && [].concat(d.tema).some(x => temas.has(x))); if (doc) ESC.papel(doc, () => { abreDocumento(doc).then(() => t === turno && ESC.papel(null)); });
}

/* ---- Una prueba ---- */
async function juega(id, sem = Date.now(), fallos = 0) {
  const t = ++turno, { A, R } = TODAS[id], st = R.gen(semilla(id + sem)), d = Object.fromEntries(st.med.map(m => [m.k, m.v])), M = R.mando, dec = M.paso >= 1 ? 0 : M.paso >= 0.1 ? 1 : M.paso >= 0.01 ? 2 : 3, esc = x => x.toFixed(dec).replace('.', ',');
  sitio = 'maquina'; limpia('fin', 'titulo', 'pie', 'teclas'); barra(); ESC.recoge(); ESC.folio(null); await ESC.monta(A.id); if (t !== turno) return; ESC.medidores(st.med); let ayuda = 0, tirando = false, dentro = 0;
  const val = el('input', { 'aria-label': `${M.n}, en ${M.u}`, inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', onfocus: () => val.select(), onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter') { toma(); tira(); } if (e.key === 'Escape') val.blur(); if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); toma(); ESC.mando.fija(ESC.mando.x + (e.key === 'ArrowUp' ? 1 : -1) * M.paso); val.value = esc(ESC.mando.x); } }, onblur: () => toma() }), toma = () => { const x = lee(val.value); if (Number.isFinite(x)) ESC.mando.fija(x); val.value = esc(ESC.mando.x); };
  const girar = x => { if (document.activeElement !== val) val.value = esc(x); if (!R.vivo || tirando) return; const q = juzga(st, R, x).q; clearTimeout(dentro); if (q === 'bien') dentro = setTimeout(() => t === turno && tira(), ESC.rapido ? 60 : 1100); else linea(Math.abs(x - M.ini) > (M.max - M.min) * 0.12 ? R[q] : R.entra); };
  const tira = async () => { if (tirando || t !== turno) return; tirando = true; limpia('pie'); const x = ESC.mando.x, J2 = juzga(st, R, x); ESC.cierraLupa(); if (R.vivo) ESC.mando.para(); else { await ESC.tira(); await ESC.destapa(); } await ESC.suelta(st, x, J2.q, R); if (t !== turno) return; J2.q === 'bien' ? gana(x) : pierde(J2, x); };
  ya = { id, A, R, st, tira }; ESC.prepara(st, R, M.ini, girar, tira); val.value = esc(M.ini); if (!R.vivo) ESC.cubre(); if (globalThis.J) J.ya = ya; linea(R.entra);
  if (!R.vivo) { const pista = boton('Pista', () => { const p = R.pistas?.[ayuda]; if (!p) return; ayuda++; linea(p); if (ayuda >= R.pistas.length) pista.disabled = true; }); pie(el('label', { class: 'valor' }, val, el('span', {}, M.u)), boton('Probar', () => { toma(); tira(); }, 'si'), R.pistas?.length ? pista : null, fallos ? boton('Ver la solución', () => explica(false)) : null); }
  const gana = async x => { S.acierto(); E.registra(clave(id), fallos || ayuda ? 0.5 : 1); const g = guardado(), er = Math.abs(x - st.v) / (st.tol || 1), mejor = g.marcas?.[id]; if (!R.vivo && !(mejor <= er)) salva({ marcas: { ...g.marcas, [id]: er } }); salva({ hechas: { ...guardado().hechas, [id]: 1 } }); linea(R.tras + (R.vivo ? '' : ` Te has ido ${n(Math.abs(x - st.v), 2)} ${M.u}.`)); await espera(3200); if (t === turno) explica(true); };
  const pierde = async (q, x) => { S.fallo(); E.registra(clave(id), 0); linea([R[q.q], q.por || (q.cerca ? 'Te has quedado cerca: revisa los decimales.' : '')].filter(Boolean).join(' ')); if (fallos >= 2) { await espera(3500); return t === turno && explica(false); } pie(boton('Otra vez', () => juega(id, fallos ? Date.now() : sem, fallos + 1), 'si'), boton('Ver la solución', () => explica(false))); nodos.pie.querySelector('button').focus({ preventScroll: true }); };
  const explica = async bien => { if (t !== turno) return; tirando = true; ESC.mando.para(); const c = CUENTA[id]?.(st, d); if (!R.nota && !c) return mesa(); limpia('pie'); linea(null); await ESC.folio(`<div class="cols${R.nota && c ? '' : ' una'}">${R.nota ? `<div>${notaHTML(R.nota)}</div>` : ''}${c ? `<div class="cta"><h3>${bien ? 'Con estos números' : 'La cuenta'}</h3>${c.map(l => `<p>${md(l)}</p>`).join('')}</div>` : ''}</div>`); if (t !== turno) return; pie(boton(bien ? 'Seguir' : 'Probar con otros números', () => bien ? mesa() : juega(id, Date.now(), 0), 'si')); nodos.pie.querySelector('button').focus({ preventScroll: true }); };
}

/* ---- Práctica: preguntas y demostraciones con tiras de papel ---- */
const entra = (donde = 'practica') => { const t = ++turno; ya = null; sitio = donde; limpia('fin', 'titulo', 'pie', 'teclas', 'hoja'); ESC.guarda(); ESC.recoge(); ESC.folio(null); ESC.quitaAparato(); ESC.plano(donde === 'boli' ? 'lado' : 'practica'); barra(); return t; }, sigue = txt => new Promise(ok => { pie(boton(txt, ok, 'si')); nodos.pie.querySelector('button').focus({ preventScroll: true }); });
async function preguntas(l) {
  const t = entra(); ESC.folio(null);
  for (const it of toca(l).slice(0, 8)) { const p = it.item, ops = baraja(Math.random, p.opciones.map((texto, i) => ({ texto, ok: i === p.correcta }))); linea(p.enunciado); await ESC.reparte(ops); const i = await ESC.elige(); if (t !== turno) return; E.registra(it.clave, ops[i].ok ? 1 : 0); ops[i].ok ? S.acierto() : S.fallo(); for (let k = ops.length - 1; k >= 0; k--) if (!ops[k].ok) ESC.quema(k); linea(`${ops[i].ok ? 'Bien.' : 'No.'} ${p.porque}`); await sigue('Siguiente'); if (t !== turno) return; limpia('pie'); await ESC.recoge(); }
  mesa();
}
function portada() {
  turno++; ya = null; sitio = 'portada'; ESC.recoge(); ESC.folio(null); calculadora(false); limpia('hoja', 'cifra', 'pide', 'fin', 'pie', 'linea', 'teclas', 'titulo'); ESC.guarda(); ESC.quitaAparato(); ESC.plano('titulo'); const g = guardado(), ult = g.juicios?.at(-1), H = { ESC, X, nodos, pon, limpia, linea, pie, boton, barra: x => { sitio = x ? 'examen' : 'portada'; barra(x); }, portada, salva, guardado, corta: f => { const t = ++turno, i = setInterval(() => { if (t !== turno) { f(); clearInterval(i); } }, 150); } };
  ESC.expone(['turbina/arranca', 'campana/hervir'].map(id => ({ id: TODAS[id].A.id, nombre: TODAS[id].A.nombre, R: TODAS[id].R, st: TODAS[id].R.gen(semilla(id)) })), null, null, 'titulo');
  const D = X ? BOL.dia() : null, q = D ? D.l.slice(D.i).map(c => X.porId.get(c)) : [], np = q.filter(x => x.tipo === 'problema').length, nd = q.length - np, un = (k, a, b) => k ? `${k} ${k === 1 ? a : b}` : '';
  pon('titulo', el('section', { class: 'titulo' }, el('h1', {}, 'Banco de pruebas'), X ? el('p', {}, `Termodinámica, segundo parcial. Quedan ${dias()} días. `, q.length ? `Para hoy: ${[un(np, 'problema', 'problemas'), un(nd, 'demostración', 'demostraciones')].filter(Boolean).join(' y ')}, unas ${largo(q.reduce((s, x) => s + minutos(x), 0))}. Necesitas papel, boli y calculadora.` : 'Lo de hoy está hecho.') : el('p', {}, 'Termodinámica, segundo parcial.'), X ? el('button', { class: 'pb si grande', onclick: () => BOL.tanda() }, q.length ? D.i ? 'Seguir con lo de hoy' : 'Problemas de hoy' : 'Otra tanda') : null, el('button', { class: 'pb grande', onclick: () => mesa() }, 'Máquinas, para entender cada tema'), X ? el('button', { class: 'pb grande', onclick: () => { limpia('titulo'); ESC.guarda(); simulacro(H); } }, 'Simulacro de examen, 3 h', ult ? ` (último: ${n(Math.round(ult.nota * 10) / 10, 3)})` : '') : null)); barra();
}
(async () => {
  try {
    const [e, x] = await Promise.all([creaEscena(document.querySelector('#lienzo')), cargaExamen('termo').catch(err => { console.error(err); return null; })]); ESC = e; X = x; CUA = creaCuaderno({ X, TODAS, sabe, guardado, BOL: () => BOL, ya: () => ya, portada, preguntas }); if (X) BOL = creaBoli({ ESC, X, pon, limpia, linea, pie, boton, entra, salva, guardado, tablas, nodos, portada, turno: () => turno }); ESC.rapido = new URLSearchParams(location.search).has('prueba'); document.querySelector('#carga').remove(); e.M.arranca(); portada(); e.funde(0, 0.9);
    addEventListener('pointerdown', () => { S.despierta(); S.ambiente([{ tipo: 'viento', f: 420, g: 0.018, q: 0.5, vaiven: 0.05 }]); }, { once: true });
    if (new URLSearchParams(location.search).has('depura')) globalThis.J = { ESC, X, mesa, juega, portada, preguntas, abreCuaderno, nodos, TODAS, BOL }; window.listo = true;
  } catch (err) { console.error(err); document.querySelector('#carga').textContent = 'No se ha podido cargar el juego. Recarga la página.'; }
})();
