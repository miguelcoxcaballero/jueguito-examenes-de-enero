// Memoria del jugador, común a los tres juegos: qué domina, qué falla y qué toca ahora.
import { progreso, guarda } from './guardado.js';
import { cargaExamen } from './contenido.js';
const MIN = 60e3, DIA = 864e5, ESPERA = [0, 8 * MIN, 0.8 * DIA, 2 * DIA, 4 * DIA, 7 * DIA];
/** calidad: 1 bien sin ayuda · 0.5 con ayuda o al segundo intento · 0 mal */
export function registra(clave, calidad) {
  const p = progreso(), i = p.items[clave] || { c: 0, b: 0, m: 0 }, ahora = Date.now();
  if (calidad >= 1) { i.c = Math.min(5, i.c + (ahora >= (i.p || 0) || i.c < 2 ? 1 : 0)); i.b++; } else if (calidad > 0) { i.c = Math.max(1, i.c); i.b++; } else { i.c = Math.max(0, i.c - 2); i.m++; }
  i.p = ahora + ESPERA[i.c]; i.t = ahora; p.items[clave] = i; const d = new Date().toISOString().slice(0, 10); p.dias[d] = (p.dias[d] || 0) + 1; guarda(); return i;
}
export const nivel = clave => progreso().items[clave]?.c || 0;
export const visto = clave => !!progreso().items[clave];
/** Urgencia: lo fallado y lo vencido primero, luego lo nuevo, y al final lo dominado. */
export function urgencia(clave, ahora = Date.now()) { const i = progreso().items[clave]; if (!i) return 5; if (i.c === 0) return 9; if (ahora >= i.p) return 7 - i.c * 0.4 + Math.min(2, (ahora - i.p) / DIA); return 1 - i.c * 0.15; }
/** Elige n elementos de una lista [{clave}] por urgencia con algo de azar. */
export function elige(lista, n, r = Math.random) { return lista.map(x => [urgencia(x.clave) + r() * 2.5, x]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]); }
export async function items(examen, { tema, tipo, nivelMax } = {}) { const e = await cargaExamen(examen); return [...e.porId.values()].filter(x => (!tema || x.tema.id === tema) && (!tipo || x.tipo === tipo) && (!nivelMax || (x.item.nivel || 1) <= nivelMax)); }
/** Dominio 0..1 de un tema: pesa más lo que más cae (problemas y demostraciones). */
export function dominio(tema) { const P = { preguntas: 1, derivaciones: 2.5, problemas: 3.5 }; let s = 0, t = 0; for (const [k, w] of Object.entries(P)) for (const i of tema[k]) { t += w; s += w * Math.min(1, nivel(`${tema.id}/${i.id}`) / 3); } return t ? s / t : 0; }
export function fallados(e) { return [...e.porId.values()].filter(x => progreso().items[x.clave]?.c === 0 && progreso().items[x.clave]?.m); }
