// «Sin remitente», fase 7 (audio): música y efectos de las 7 escenas. Los WAV están en sonidos/ y se suben como "Remitente: <nombre>".
// Música: ElevenLabs (eleven_music_v2_5, instrumental, 125 s), partida en un tramo por escena (partir_musica.mjs): musica_N.wav.
// Se saltea el primer 1,5 s para que el final real del tema caiga al final del video.
// Efectos: ElevenLabs (eleven_text_to_sound_v3). Se colocan con los inicios reales de cada plano (los da montar). La voz manda.
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
const S = (n) => `Remitente: ${n}`;
// largo de cada WAV (ms)
const LARGO = {noche: 10000, plaza: 10000, cohetes: 6000, papel: 3000, caja: 2000, yoyo: 1480, tacho: 2000, timbre: 1480, monedas: 2000, puerta: 2480, registradora: 2480};
// bucle entre t0 y t1: copias seguidas SIN bucle, la última recortada (trampa de bucle + recorte: ver lecciones)
const tramo = (n, t0, t1, volumen, entrada = 400, salida = 500) => {
    const L = LARGO[n], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(S(n), t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};
const uno = (n, t, v, extra) => clip(S(n), t, v, extra);
// duraciones de las escenas (ms): de ellas sale el tramo de música de cada una
export const DURACION = [10000, 12000, 19600, 12000, 20800, 29000, 21000];
export const SALTO_MUSICA = 600;
const MUSICA = 0.2, EFECTOS = 1, MUSICA_FINAL = 1.5;   // el final del tema es suave: la 7 va mas alta
// [inicio de cada plano], fin de la escena
const E = {
    // terraza de noche: grillos; la caja pasa de mano (2,4 s); cohetes lejos
    1: ([a], f) => [...tramo("noche", a, f, 0.3, 600, 600), uno("caja", a + 2500, 0.3), uno("cohetes", a + 5600, 0.18)],
    // living: ella abre el regalo (la tapa, 1,2 s); cohetes lejos en el primer plano cercano
    2: ([a, b], f) => [uno("papel", a + 1100, 0.4), uno("cohetes", b + 2200, 0.12)],
    // plaza y esquina de noche (grillos); en el living él se lleva la caja (2,9 s)
    3: ([a, b, c], f) => [...tramo("noche", a, c, 0.28, 400, 300), uno("caja", c + 3450, 0.4)],
    // el yo-yo: la caja vuelve cuatro veces (cada tiro vuelve a los 640 ms)
    4: ([a], f) => [...tramo("noche", a, f, 0.14, 600, 600), ...[1500, 4200, 6900, 9700].map((t) => uno("yoyo", a + t + 520, 0.35))],
    // terraza: él suelta el hilo (4,3 s); living: la mesa nueva; plaza: la caja pasa de mano (1,3 s); esquina: la caja junto al tacho
    5: ([a, b, c, d], f) => [...tramo("noche", a, b, 0.28, 400, 300), uno("yoyo", a + 4300, 0.2), uno("papel", b + 500, 0.25),
        ...tramo("noche", c, f, 0.26, 300, 800), uno("caja", c + 1300, 0.3), uno("tacho", d + 300, 0.3)],
    // la plaza de día; las monedas en el frasco (siete manos); el timbre de la bici
    6: ([a, b, c], f) => [...tramo("plaza", a, b, 0.3, 500, 300), uno("timbre", a + 3200, 0.35),
        ...Array.from({length: 7}, (_, k) => uno("monedas", b + 300 + k * 900 + 850, 0.22, {recorte: [0, 800], fundido: {entrada: 0, salida: 200}})),
        ...tramo("plaza", c, f, 0.3, 300, 1200), uno("timbre", c + 5200, 0.35)],
    // almacén: la caja registradora cuando paga (1 s); la puerta cuando sale; afuera: grillos y cohetes con «Felices fiestas»
    7: ([a, b, c], f) => [uno("registradora", a + 1200, 0.35), uno("puerta", a + 5000, 0.35),
        ...tramo("noche", c, f, 0.26, 400, 1500), uno("cohetes", c + 3600, 0.22)],
};
// inicios: comienzo de cada plano (ms); duracion: largo de la escena
export function ambiente(n, inicios, duracion) {
    if (DURACION[n - 1] !== duracion) console.log(`  AVISO escena ${n}: dura ${duracion} y la tabla DURACION dice ${DURACION[n - 1]} (la música se corre)`);
    const musica = clip(`Remitente: música ${n}`, 0, Math.round(MUSICA * (n === 7 ? MUSICA_FINAL : 1) * 1000) / 1000, n === 1 ? {fundido: {entrada: 400, salida: 0}} : {});
    return [musica, ...E[n](inicios, duracion).map((c) => ({...c, volumen: Math.round(c.volumen * EFECTOS * 1000) / 1000}))];
}
