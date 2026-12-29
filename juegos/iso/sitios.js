// Lo que hay en cada sitio: qué se ve en el depósito, qué raíles existen y qué rarezas se notan.
import * as f from './fisica.js';
const c01 = x => Math.min(1, Math.max(0, x)), caliente = T => ['#3d6f94', '#6d8b95', '#b08d57', '#b8653c', '#a8372a'][Math.min(4, Math.max(0, Math.floor((T - 200) / 200)))];
export const SITIOS = {
  refrigerante: { tema: 'fases', lugar: 'La campana', lee: [['p', 'bar', 3], ['t', '°C', 3], ['h', 'kJ/kg', 3]],
    gota: (h, p) => { const e = f.ph(h, p), m = e.fase === 'mezcla'; return { vel: c01((e.T - 210) / 200), gas: m ? .3 : c01(.22 + p / 40), liq: m ? .9 * (1 - e.x) : e.fase === 'vapor' ? 0 : .97, col: '#a85a3a', dice: m ? 'líquido y vapor' : e.fase === 'vapor' ? 'vapor' : 'líquido' }; },
    raíles: [
      { id: 'compresor', p: 'isentropica', de: [380, 4], a: [403, 13], voz: ['El compresor aprieta el vapor y el vapor se calienta.', 'Sale a 58 °C. Tiene que salir más caliente que la cocina para poder soltar el calor.', 'En esta línea la entropía no cambia. Se llama isentrópica.'] },
      { id: 'rejilla', p: 'isobara', de: [403, 13], a: [255, 13], voz: ['La rejilla de detrás de la nevera. El fluido suelta calor.', 'Mira el depósito: se va haciendo líquido y la temperatura no baja de 50 °C.', 'En toda la línea hay la misma presión. Se llama isobara.'] },
      { id: 'tubito', p: 'isentalpica', de: [255, 13], a: [255, 4], voz: ['Una válvula. La presión baja de 13 a 4 bar.', 'Parte del líquido se evapora y enfría al resto: de 40 °C a 7 °C.', 'La energía no cambia, 255 kJ/kg todo el rato. Se llama isentálpica.'] },
      { id: 'cajon', p: 'isobara', de: [255, 4], a: [380, 4], voz: ['Dentro de la nevera. El fluido está a 7 °C y la comida, más caliente.', 'Coge calor de la comida y se evapora. Hasta que no queda líquido, no se calienta.', 'También es una isobara, a 4 bar.'] }] },
  brayton: { tema: 'brayton', lugar: 'El cañón', lee: [['p', 'bar', 3], ['T', 'K', 3], ['s', 'kJ/(kg K)', -2]],
    gota: (s, T) => { const p = f.pTs(s, T); return { vel: c01(T / 1700), gas: c01(.1 + .2 * Math.log(1 + p / T * 900)), liq: 0, col: caliente(T), dice: 'aire' }; },
    raíles: [
      { id: 'subir', p: 'isentropica', de: [0.02, 300], a: [0.02, 640], voz: ['El compresor de un motor. El aire pasa de 1 a 13 bar.', 'Se calienta de 300 a 640 K solo por comprimirlo, como el bombín de una bici.', 'La entropía no cambia: es una isentrópica.'] },
      { id: 'quemar', p: 'isobara', de: [0.02, 640], a: [0.88, 1500], voz: ['La cámara de combustión. La temperatura sube hasta 1500 K.', 'La presión no sube, porque el aire puede salir por el otro lado.', 'Vas siempre por la misma curva de nivel, 13 bar. Es una isobara.'] },
      { id: 'bajar', p: 'isentropica', de: [0.88, 1500], a: [0.88, 720], voz: ['La turbina. El aire vuelve a 1 bar y se enfría.', 'Baja 780 K. Al comprimirlo solo había subido 340 K.', 'La diferencia es el trabajo que queda para mover el avión.'] }] } };
export const MEJORAS = [
  { id: 'turbo', nombre: 'Turbo largo', que: 'Dura el doble.', precio: 300 }, { id: 'suelo', nombre: 'Efecto suelo', que: 'Aceleras al volar pegado al terreno.', precio: 700 },
  { id: 'iman', nombre: 'Imán', que: 'Coges los raíles desde más lejos.', precio: 1200 }, { id: 'giro', nombre: 'Giro cerrado', que: 'Mantén espacio para girar el doble.', precio: 1800 }];
/** Rarezas: lo que se ve sin explicación. `tras`: lo que hay que haber entendido para que aparezca. Se entiende volando un raíl (r), una línea (l) o mirando (v). */
export const RAREZAS = [
  { id: 'cajon', sitio: 'refrigerante', r: 'cajon', luz: 'vapor', nota: 'Aquí entra calor y la temperatura no sube' },
  { id: 'compresor', sitio: 'refrigerante', r: 'compresor', luz: 'humo', nota: 'Se calienta y nadie le da calor' },
  { id: 'tubito', sitio: 'refrigerante', r: 'tubito', luz: 'nieve', nota: 'Se enfría 33 grados sin soltar calor' },
  { id: 'rejilla', sitio: 'refrigerante', r: 'rejilla', luz: 'vapor', tras: ['cajon'], nota: 'Aquí sale calor y la temperatura no baja' },
  { id: 'nevera', sitio: 'refrigerante', l: 'nevera', tras: ['cajon', 'compresor', 'tubito', 'rejilla'], nota: '¿Qué pasa si se unen los cuatro raíles?' },
  { id: 'helados', sitio: 'refrigerante', l: 'helados', tras: ['nevera'], nota: '¿Cuánto fluido hace falta para una vitrina entera?' },
  { id: 'asfalto', sitio: 'refrigerante', l: 'asfalto', tras: ['nevera'], nota: '¿Por qué un coche al sol gasta tanto en aire acondicionado?' },
  { id: 'invierno', sitio: 'refrigerante', l: 'invierno', tras: ['nevera'], nota: 'Una casa se calienta con aire de la calle a 5 °C' },
  { id: 'viejo', sitio: 'refrigerante', l: 'viejo', tras: ['helados'], nota: 'Este compresor saca el vapor más caliente que los demás' },
  { id: 'burbujas', sitio: 'refrigerante', l: 'burbujas', tras: ['asfalto'], nota: '¿Por qué enfría menos cuando hay burbujas en la válvula?' },
  { id: 'cima', sitio: 'refrigerante', v: true, en: [352, 30], tras: ['asfalto'], nota: 'La campana se acaba aquí arriba', voz: ['Aquí el líquido y el vapor tienen casi la misma densidad.', 'Un poco más arriba, a 95 °C y 34 bar, son iguales. Es el punto crítico.', 'Por encima se pasa de líquido a gas sin que hierva.'] },
  { id: 'subir', sitio: 'brayton', r: 'subir', luz: 'humo', nota: 'El aire sube 340 K sin quemar nada' },
  { id: 'quemar', sitio: 'brayton', r: 'quemar', luz: 'humo', nota: 'Se quema combustible y la presión no sube' },
  { id: 'bajar', sitio: 'brayton', r: 'bajar', luz: 'nieve', nota: 'Baja el doble de grados de los que subió' },
  { id: 'arranque', sitio: 'brayton', l: 'arranque', tras: ['subir', 'quemar', 'bajar'], nota: '¿Puede la turbina mover su propio compresor?' },
  { id: 'justo', sitio: 'brayton', l: 'justo', tras: ['arranque'], nota: 'Comprime el triple que otro motor y da menos trabajo' },
  { id: 'roce', sitio: 'brayton', l: 'roce', tras: ['arranque'], nota: 'Mismo motor, casi el doble de combustible' },
  { id: 'cabina', sitio: 'brayton', l: 'cabina', tras: ['arranque'], nota: 'Los aviones enfrían la cabina sin refrigerante' },
  { id: 'escape', sitio: 'brayton', l: 'escape', tras: ['roce'], nota: 'El escape sale muy caliente y no se aprovecha' },
  { id: 'dossaltos', sitio: 'brayton', l: 'dossaltos', tras: ['justo'], nota: 'Este compresor para a mitad para enfriar el aire' }];
