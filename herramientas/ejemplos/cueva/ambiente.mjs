// Fase 6: musica y efectos de las escenas 2 a 10 (sintetizados: musica.mjs y sonido.mjs). Se colocan con los inicios
// reales de cada plano (los da montar). La voz va primero y manda: la musica queda baja y el ambiente mas bajo.
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
const LARGO = {"Cueva: lluvia": 8000, "Cueva: corriente": 6000, "Cueva: aire": 8000, "Cueva: bomba": 4000, "Cueva: viento": 8000, "Cueva: grillos": 6000};
// bucle entre t0 y t1: copias seguidas SIN bucle, la ultima recortada (ver lecciones, seccion 6)
const tramo = (s, t0, t1, volumen, entrada = 500, salida = 500) => {
    const L = LARGO[s], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(s, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};
const varios = (s, ts, v) => ts.map((t) => clip(s, t, v));
const MUSICA = 0.23;   // Lightless Dawn (+12 dB en el archivo), medido con mezcla.mjs: fondo 16-18 dB bajo la voz
export const MUSICA_LD = (n) => `Música (LD): escena ${n}`;
// el usuario pidio bajar los efectos (2026-12-14): todos al 60 %
export const EFECTOS = 0.6;
// 2026-12-15: los efectos de dentro de la cueva sonaban chillones o a lija; se usan las versiones sin agudos de suave.mjs
export const SUAVE_VIEJO = Object.fromEntries(["gota", "respiración", "salpicadura", "lápiz", "corriente", "burbujas"].map((n) => [`Cueva: ${n}`, `Cueva: ${n} suave`]));
// 2026-12-21: los efectos sintetizados se cambian por efectos de ElevenLabs ("Cueva (EL): x", archivos en sonidos_el_norm/,
// con el mismo nivel que los anteriores) y la musica por "Lightless Dawn" (Kevin MacLeod, CC BY 4.0). Pedido del usuario.
export const EL = ["gota", "respiración", "salpicadura", "lápiz", "corriente", "burbujas", "lluvia", "trueno", "aire", "bomba", "viento", "grillos", "ambiente"];
export const SUAVE = Object.fromEntries(EL.map((n) => [`Cueva: ${n}`, `Cueva (EL): ${n}`]));
export const suave = (c) => ({...c, sonido: SUAVE[c.sonido] || c.sonido});
const E = {
    2: ([a, b, c, d], f) => [...tramo("Cueva: viento", a, b, 0.12), ...tramo("Cueva: aire", b, c, 0.18, 300, 300), ...tramo("Cueva: aire", c, d, 0.18, 0, 300),
        ...tramo("Cueva: lluvia", c + 300, d, 0.3, 900, 200), clip("Cueva: trueno", c + 900, 0.5), ...tramo("Cueva: lluvia", d, f, 0.36, 200, 600), ...tramo("Cueva: corriente", d + 1000, f, 0.14, 1500, 600)],
    3: ([a, b, c], f) => [...tramo("Cueva: corriente", a, b, 0.24), ...tramo("Cueva: aire", a, f, 0.14), ...tramo("Cueva: corriente", b, c, 0.28, 200, 300), ...varios("Cueva: salpicadura", [b + 300, b + 1300, b + 2300], 0.22),
        ...varios("Cueva: gota", [c + 800, c + 3100], 0.3)],
    4: ([a, b, c], f) => [...tramo("Cueva: aire", a, f, 0.2, 400, 800), ...varios("Cueva: gota", [a + 900, a + 3300, b + 300, b + 1500, b + 2700, b + 3900, c + 1500, c + 4600], 0.4)],
    5: ([a, b], f) => [...tramo("Cueva: bomba", a, b, 0.3, 400, 300), ...tramo("Cueva: corriente", a, f, 0.18), ...tramo("Cueva: grillos", a + 3000, f, 0.08, 1200, 800)],
    6: ([a, b, c, d, e], f) => [...tramo("Cueva: aire", a, d, 0.15), ...varios("Cueva: burbujas", [a + 300, a + 1900, a + 3300], 0.3), ...varios("Cueva: respiración", [a + 600, a + 2700], 0.25),
        clip("Cueva: salpicadura", b + 300, 0.4), ...varios("Cueva: gota", [b + 2600, b + 5200], 0.3), ...varios("Cueva: lápiz", [c + 300, c + 2300], 0.45),
        ...tramo("Cueva: corriente", d, e, 0.12, 200, 200), ...tramo("Cueva: viento", e, f, 0.12, 300, 700)],
    7: ([a, b, c], f) => [...tramo("Cueva: aire", a, c, 0.15), ...varios("Cueva: respiración", [a + 300, a + 3300, b + 200, b + 2000], 0.28), ...varios("Cueva: burbujas", [a + 1000, a + 4200, b + 3200], 0.3),
        ...tramo("Cueva: lluvia", c, f, 0.24, 400, 800)],
    8: ([a, b, c, d], f) => [...tramo("Cueva: aire", a, d, 0.16), ...varios("Cueva: gota", [a + 600, a + 2300], 0.3), clip("Cueva: respiración", b + 2600, 0.3),
        clip("Cueva: salpicadura", c + 1900, 0.4), ...varios("Cueva: burbujas", [c + 2100, c + 4000], 0.35), ...tramo("Cueva: lluvia", d, f, 0.4, 200, 700), clip("Cueva: trueno", d + 300, 0.45)],
    9: ([a, b, c], f) => [...varios("Cueva: respiración", [a + 300, a + 2200], 0.28), clip("Cueva: burbujas", a + 1200, 0.3),
        clip("Cueva: bomba", c, 0.3, {recorte: [0, 1300], fundido: {entrada: 100, salida: 500}}), ...tramo("Cueva: corriente", c + 900, f, 0.34, 1500, 800)], // sin lluvia: sonaba a ruido blanco (usuario, 2026-12-16)
    10: ([a, b], f) => [...tramo("Cueva: grillos", a, b + 3000, 0.13, 500, 2000), ...tramo("Cueva: viento", a, f, 0.1, 500, 2500)],
};
// inicios: comienzo de cada plano (ms); duracion: largo de la escena
export function ambiente(n, inicios, duracion) {
    return [clip(MUSICA_LD(n), 0, MUSICA, {fundido: {entrada: n === 2 ? 600 : 0, salida: 0}}), ...E[n](inicios, duracion).map(suave).map((c) => ({...c, volumen: Math.round(c.volumen * EFECTOS * 1000) / 1000}))];
}
