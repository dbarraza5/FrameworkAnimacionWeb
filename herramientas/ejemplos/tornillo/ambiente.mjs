// "El tornillo", fase 7 (audio): musica y efectos para las 11 escenas. Los WAV estan en sonidos/ y se suben como "Tornillo: <nombre>".
// Musica: "Investigations" de Kevin MacLeod (incompetech.com, CC BY 4.0: dar credito al publicar). El tema (93,5 s) se alargo a 149,5 s
// (0-81 s y, con un fundido de 3 s, desde los 22 s hasta el final real) y se partio en un tramo por escena (musica_N.wav), seguidos y sin hueco.
// Efectos: ElevenLabs (eleven_text_to_sound_v3). Se colocan con los inicios reales de cada plano (los da montar). La voz manda.
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
const S = (n) => `Tornillo: ${n}`;
// largo de cada WAV (ms)
const LARGO = {maquina: 10000, frena: 4000, martillo: 5000, reloj: 6000, pasos: 5000, porton: 3000, caja: 2000, tornillo: 1480, arranque: 6000,
    festejo: 4000, sobre: 1480, golpe: 1000, pluma: 3000, explosion: 3000, noche: 8000};
// bucle entre t0 y t1: copias seguidas SIN bucle, la ultima recortada (trampa de bucle + recorte: ver lecciones)
const tramo = (n, t0, t1, volumen, entrada = 400, salida = 500) => {
    const L = LARGO[n], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(S(n), t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};
const uno = (n, t, v, extra) => clip(S(n), t, v, extra);
// duraciones de las escenas (ms): de ellas sale el tramo de musica de cada una
export const DURACION = [10300, 14000, 13100, 13000, 11000, 12000, 15100, 12600, 15000, 16600, 16000];
const MUSICA = 0.36, EFECTOS = 1; // medido con mezcla.mjs: el fondo queda unos 17 dB bajo la voz, como el emperador despues de bajarlo
// el giro del tornillo en el plano del panel (gancho.mjs: GIRA0)
const GIRA0 = 800;
// [inicio de cada plano], fin de la escena
const E = {
    // el gancho: el clic del cuarto de vuelta
    1: ([a, b, c], f) => [uno("tornillo", a + GIRA0, 0.5)],
    // la maquina en marcha todo el tiempo
    2: ([a], f) => [...tramo("maquina", a, f, 0.3, 600, 400)],
    // se frena; silencio de brazos cruzados; el reloj de la oficina; las cajas que caen
    3: ([a, b, c, d], f) => [...tramo("maquina", a, a + 1900, 0.3, 0, 300), uno("frena", a + 1500, 0.45),
        ...tramo("reloj", c, d, 0.35, 200, 200), ...[60, 600, 1050].map((t) => uno("golpe", d + t + 380, 0.25))],
    // martillazos; desarman (pasos del que carga el engranaje); el calendario (el reloj de fondo)
    4: ([a, b, c], f) => [...tramo("martillo", a, b, 0.32, 200, 300), ...tramo("pasos", b, c, 0.22, 200, 400), ...tramo("reloj", c, f, 0.2, 400, 500)],
    // el porton que se abre y los pasos del viejo
    5: ([a, b, c], f) => [uno("porton", b + 150, 0.4), ...tramo("pasos", b + 700, c, 0.28, 200, 400)],
    // camina alrededor; escucha en silencio; el dueño con el reloj de bolsillo
    6: ([a, b, c], f) => [...tramo("pasos", a, b, 0.26, 300, 500), ...tramo("reloj", c, f, 0.3, 200, 400)],
    // la caja; el cuarto de vuelta; el arranque en cadena y la maquina en marcha; el festejo
    7: ([a, b, c, d, e], f) => [uno("caja", a + 300, 0.4), uno("tornillo", c + GIRA0, 0.5), uno("arranque", d + 200, 0.45),
        ...tramo("maquina", d + 4200, f, 0.3, 1200, 600), uno("festejo", e + 300, 0.35)],
    // abre el sobre; (palido, en silencio); el golpe en el escritorio y la pluma furiosa
    8: ([a, b, c], f) => [uno("sobre", a + 500, 0.35), uno("golpe", c + 420, 0.5), ...tramo("pluma", c + 1550, f, 0.3, 100, 400)],
    // el sobre cae en el escritorio
    9: ([a, b], f) => [uno("sobre", a + 800, 0.4)],
    // el taller de noche (con el aprendiz trabajando); la explosion; leyendo; envejece; el dueño firma
    10: ([a, b, c, d, e], f) => [...tramo("noche", a, e, 0.22, 600, 800), uno("explosion", b + 650, 0.45), ...tramo("pluma", e + 600, e + 2600, 0.25, 200, 400)],
    // la maquina a pleno; el viejo se va (pasos que se alejan)
    11: ([a, b, c], f) => [...tramo("maquina", a, b, 0.28, 300, 500), ...tramo("pasos", b, b + 3800, 0.22, 200, 1500)],
};
// inicios: comienzo de cada plano (ms); duracion: largo de la escena
export function ambiente(n, inicios, duracion) {
    if (DURACION[n - 1] !== duracion) console.log(`  AVISO escena ${n}: dura ${duracion} y la tabla DURACION dice ${DURACION[n - 1]} (la musica se corre)`);
    const musica = clip(`Tornillo: música ${n}`, 0, MUSICA, n === 1 ? {fundido: {entrada: 300, salida: 0}} : {});
    return [musica, ...E[n](inicios, duracion).map((c) => ({...c, volumen: Math.round(c.volumen * EFECTOS * 1000) / 1000}))];
}
