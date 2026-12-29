// Asignaturas y temas. Añadir un examen = añadir una entrada aquí y sus módulos en contenido/.
export const EXAMENES = {
  termo: { id: 'termo', titulo: 'Termodinámica', parcial: 'Segundo parcial', fecha: '2027-01-11T08:00:00+01:00', temas: ['vc', 'brayton', 'gases', 'mezclas', 'humedo', 'fases'] },
};
const cache = {};
/** Carga un examen entero: { ...info, temas:[módulos], porId:Map(id→{tipo,tema,item}) } */
export function cargaExamen(id = 'termo') {
  return cache[id] ||= (async () => {
    const e = EXAMENES[id], prueba = globalThis.location?.search.includes('depura');
    const temas = (await Promise.all(e.temas.map(t => import(`../contenido/${id}/${t}.js`).then(m => m.default, err => { if (prueba) return null; throw err; })))).filter(Boolean);
    const porId = new Map();
    for (const tema of temas) for (const [k, tipo] of [['conceptos', 'concepto'], ['preguntas', 'pregunta'], ['derivaciones', 'derivacion'], ['problemas', 'problema']]) for (const item of tema[k]) porId.set(`${tema.id}/${item.id}`, { tipo, tema, item, clave: `${tema.id}/${item.id}` });
    return { ...e, temas, porId, tema: t => temas.find(x => x.id === t) };
  })();
}
