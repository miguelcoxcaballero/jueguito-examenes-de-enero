// Estado de la partida y guardado. `hecho` guarda lo entendido; `raras`, lo visto sin explicar (1) y lo tachado (2).
import * as G from '../../nucleo/guardado.js';
const nueva = () => ({ v: 4, inicio: false, temp: -14, jugado: 0, hecho: {}, hilo: {}, raras: {}, pares: [], frio: { fallos: 0, tiros: 0, ayudas: 0, turno: 0, reves: false }, verde: { fallos: 0, tiros: 0, ayudas: 0, turno: 0 }, puertas: {}, notas: {}, hojas: ['relevo'], simulacros: [] });
const g = G.juego('estacion'), vale = g && !g.borrado && g.v === 4, N = nueva(); export const P = vale ? { ...N, ...g, frio: { ...N.frio, ...g.frio }, verde: { ...N.verde, ...g.verde } } : N;
export const hayPartida = !!vale; export const guarda = () => G.guardaJuego('estacion', P);
export function reinicia() { Object.assign(P, nueva()); guarda(); }
const hecho = k => P.hecho[k]; export const objetivo = () => -14 + (hecho('preso') ? 4 : 0) + (hecho('arranca') ? 4 : 0) + (hecho('rele') ? 3 : 0) + (hecho('reves') ? 22 : 0) + (hecho('templa') ? 2 : 0);
let ac = 0; export function pasaTiempo(dt) { P.jugado += dt; P.temp += (objetivo() - P.temp) * (1 - Math.exp(-dt / 14)); if ((ac += dt) > 45) { ac = 0; guarda(); } }
export const apunta = (sala, k, n, v, u) => { (P.notas[sala] ||= {})[k] = { n, v, u }; }; export const nota = (sala, k) => P.notas[sala]?.[k]?.v; export const borraNotas = sala => { P.notas[sala] = {}; };
export const gana = h => { if (P.hojas.includes(h)) return false; P.hojas.push(h); guarda(); return true; };
