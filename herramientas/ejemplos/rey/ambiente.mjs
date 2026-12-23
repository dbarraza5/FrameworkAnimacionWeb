// Fase 7 (audio): musica y efectos de ElevenLabs para las 12 escenas. Los WAV estan en sonidos/ y se suben como "Rey: <nombre>".
// La musica es un solo tema de 155 s partido en un tramo por escena (partir_musica.mjs: musica_N.wav), seguidos y sin hueco.
// Los efectos se colocan con los inicios reales de cada plano (los da montar). La voz manda: musica baja y efectos mas bajos.
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// largo de cada WAV (ms)
const LARGO = {"Rey: aplausos": 10000, "Rey: telar": 8000, "Rey: noche": 8000, "Rey: murmullo": 5000, "Rey: estallido": 6000, "Rey: pasos": 4000};
// bucle entre t0 y t1: copias seguidas SIN bucle, la ultima recortada (trampa de bucle + recorte: ver lecciones)
const tramo = (s, t0, t1, volumen, entrada = 400, salida = 500) => {
    const L = LARGO[s], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(s, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};
const varios = (s, ts, v) => ts.map((t) => clip(s, t, v));
// duraciones de las escenas (ms), para saber desde donde toma cada una su tramo de musica
export const DURACION = [9000, 12400, 12000, 12800, 11600, 12400, 11900, 12500, 10600, 17500, 18600, 9000];
// 2026-12-21: el usuario pidio "bajar un poco el sonido": musica y efectos al 70 %
const MUSICA = 0.21, EFECTOS = 0.7;
// [inicio de cada plano], fin de la escena
const E = {
    // el desfile: aplausos hasta que la imagen se congela en "no existia" (7,1 s), despues silencio
    1: ([a], f) => [...tramo("Rey: aplausos", a, 7100, 0.32, 300, 150)],
    // el ropero: un roce de tela en cada cambio de traje (cada 1640 ms)
    2: ([a, b], f) => [...varios("Rey: tela", [1640, 3280, 4920, 6560].map((t) => a + t - 150), 0.4)],
    // entran caminando los forasteros
    3: ([a, b, c], f) => [...tramo("Rey: pasos", a, b, 0.3, 200, 400)],
    // la bolsa de oro pasa de mano
    4: ([a, b, c], f) => [clip("Rey: monedas", c + 1000, 0.45)],
    // de noche: el saco de seda y la moneda; despues el telar que golpea en el aire
    5: ([a, b], f) => [...tramo("Rey: noche", a, f, 0.22, 600, 400), clip("Rey: monedas", a + 1200, 0.3), ...tramo("Rey: telar", b, f, 0.3, 300, 400)],
    6: ([a, b, c], f) => [...tramo("Rey: noche", a, f, 0.16, 0, 500), ...tramo("Rey: telar", a, f, 0.24, 0, 500), ...tramo("Rey: pasos", a, a + 2600, 0.26, 200, 500)],
    // la corte entra, la corte aplaude
    7: ([a, b, c], f) => [...tramo("Rey: telar", a, f, 0.2, 0, 600), ...tramo("Rey: pasos", a, b, 0.32, 200, 400), ...tramo("Rey: aplausos", c + 200, f, 0.2, 400, 600)],
    // vistiendo al emperador con aire
    8: ([a, b, c, d], f) => [...varios("Rey: tela", [a + 900, a + 2400, b + 600, c + 400], 0.3)],
    // el desfile: el pueblo aplaude
    9: ([a, b, c], f) => [...tramo("Rey: aplausos", a, f, 0.34, 500, 500)],
    // el niño: aplausos que se apagan, silencio, el murmullo que crece y el estallido
    10: ([a, b, c, d], f) => [...tramo("Rey: aplausos", a, a + 2600, 0.3, 0, 900), ...tramo("Rey: murmullo", c + 900, d, 0.4, 900, 200),
        ...tramo("Rey: estallido", d + 1100, f, 0.42, 300, 900)],
    // el final: el pueblo sigue gritando de fondo, cada vez mas lejos
    11: ([a, b, c, d], f) => [...tramo("Rey: murmullo", a, c, 0.28, 0, 400), ...tramo("Rey: murmullo", c, d + 1500, 0.18, 0, 1500)],
    12: () => [],
};
// inicios: comienzo de cada plano (ms); duracion: largo de la escena
export function ambiente(n, inicios, duracion) {
    if (DURACION[n - 1] !== duracion) console.log(`  AVISO escena ${n}: dura ${duracion} y la tabla DURACION dice ${DURACION[n - 1]} (la musica se corre)`);
    const musica = clip(`Rey: música ${n}`, 0, n === 12 ? 0.5 : MUSICA, n === 1 ? {fundido: {entrada: 300, salida: 0}} : {});
    return [musica, ...E[n](inicios, duracion).map((c) => ({...c, volumen: Math.round(c.volumen * EFECTOS * 1000) / 1000}))];
}
