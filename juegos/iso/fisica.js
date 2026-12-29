// Física de los mundos. Sin dependencias de navegador.
import * as F from '../../nucleo/fluidos.js';
export const R = 0.287, CP = 1.0045, K = R / CP;                       // aire, kJ/(kg K)
/** Presión (bar) del aire en el plano T-s, con s=0 a 300 K y 1 bar. */
export const pTs = (s, T) => Math.exp((CP * Math.log(T / 300) - s) / R);
export const sTp = (T, p) => CP * Math.log(T / 300) - R * Math.log(p);
// ---- p-h de R1234yf (kJ/kg, bar)
export const ph = (h, p) => F.estadoPh('R1234yf', p * 1e5, h);
export const satR = p => F.satP('R1234yf', p * 1e5);
export const pSat = T => F.satT('R1234yf', T).p / 1e5;
