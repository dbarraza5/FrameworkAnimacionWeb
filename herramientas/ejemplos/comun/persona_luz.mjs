// Persona de perfil en el estilo "vector con luz" (comun/luz.mjs). Mira a la derecha (+x); con espejo mira a la izquierda.
// Pies en y = 0; mide ~372 px con e = 1 (cabeza ~70 px: 5,3 cabezas, estilizado). Formas curvas (regla 8), brazos de
// grosor parejo con manga y mano de su tamano (regla 51), mano en reposo con los dedos juntos y el pulgar adelante (17, 39).
// La luz viene de ADELANTE (hacia donde mira): ese lado es claro y lleva el filo encendido (bordeLuz); atras va en sombra.
// andar: (t) => 0..1, intensidad del paso (piernas y brazos se balancean; quien lo usa mueve x y hace el rebote).
// Animacion propia: respira, parpadea, la cabeza se mece apenas, el pelo largo y la bufanda se mueven con el viento y la
// boca habla en los tramos que se le den.
//   personaLuz(n, r, {d, x, y, e, espejo, habla: [[desde, hasta]], parpadeos: [t...], viento, borde: "#color", fase, brazos})
//   r: {piel, pielSombra, labios, iris, pelo, peloLuz, peloTipo: "corto" | "largo", ropa, ropaSombra, pantalon,
//       pantalonSombra, zapatos, bufanda?, bufandaSombra?, gorra?, gorraSombra?}
//   brazos: {del: {rot, puno, bolsillo}, tras: {...}}. bolsillo: sin mano (la mano en el bolsillo; rot ~ +6). rot: grados que se suman al reposo (numero o funcion del tiempo; negativo =
//       hacia adelante; el brazo gira desde el hombro). puno: mano cerrada que agarra algo (el objeto se dibuja ANTES que la
//       persona, asi el puno queda encima: regla 46). Hombro en (-3, -266) local; la mano queda a ~126 px del hombro.
import {G, P, C, E, lin, pista, curva, r1} from "../vuelo143/mundo.mjs";
import {cinta} from "../anime/dibujo.mjs";
import {bordeLuz, sombraPiso} from "./luz.mjs";

const T0 = "rgba(0,0,0,0)";
const k2 = (v) => r1(v * 100) / 100;
// tubo de grosor que va de g0 a g1 por una linea suave
const tubo = (n, pts, g0, g1, color, extra = {}) => P(n, cinta(curva(pts, 6, false), (u) => (g0 + (g1 - g0) * u) / 2), color, extra);
// degradado de atras (sombra) hacia adelante (luz), en x local
const deAtrasA = (x0, x1, sombra, luz) => lin([x0, 0], [x1, 0], [[0, sombra], [0.55, luz], [1, luz]]);
const H = [4, -334];                       // centro de la cabeza
const h = (x, y) => [H[0] + x, H[1] + y];  // punto relativo a la cabeza
const hs = (l) => l.map(([x, y]) => h(x, y));

export function personaLuz(n, r, {d, x, y, e = 1, espejo = false, habla = [], parpadeos = [], viento = 0, borde = "#ffcf9a", fase = 0, sombra = true, brazos = {}, andar = null}) {
    const ola = (t, per, a = 1) => a * Math.sin((t + fase) / per * 2 * Math.PI);
    const resp = (t) => ola(t, 3400);                     // respiracion: -1..1
    // andar(t) 0..1: intensidad del paso (piernas que se balancean desde la cadera, brazos al reves); un paso cada 450 ms
    const zancada = (t, lado) => (andar ? andar(t) * Math.sin((t + fase) / 900 * 2 * Math.PI + (lado ? Math.PI : 0)) : 0);
    // ---------------------------------------------------------------- piernas y zapatos
    const pierna = (id, dx, tela, telaS, zap) => G(`${n}_pierna_${id}`, [0, 0], [
        tubo(`${n}_pierna_${id}_t`, [[dx - 1, -172], [dx + 2, -92], [dx, -14]], 25, 17, tela, {degradado: deAtrasA(dx - 13, dx + 13, telaS, tela)}),
        P(`${n}_zapato_${id}`, curva([[dx - 10, -18], [dx + 8, -19], [dx + 18, -9], [dx + 25, -3], [dx + 24, 0], [dx - 11, 0], [dx - 12, -9]], 4), zap,
            {degradado: lin([0, -19], [0, 0], [[0, "#4a3a44"], [1, zap]])})],
        andar ? {pivote: [dx, -172], claves: {rotacion: pista(d, (t) => k2(-24 * zancada(t, id === "tras")), 40)}} : {});
    // ---------------------------------------------------------------- brazos (hombro -> codo -> muneca) y mano relajada
    const brazo = (id, lejos) => {
        const tela = lejos ? r.ropaSombra : r.ropa, piel = lejos ? r.pielSombra : r.piel;
        const gesto = brazos[lejos ? "tras" : "del"] || {}, extra = typeof gesto.rot === "function" ? gesto.rot : () => gesto.rot || 0;
        // puno (regla 44): la mano entera cerrada, con nudillos redondos y el pulgar cruzado por encima
        const mano = gesto.puno
            ? P(`${n}_mano_${id}`, curva([[-9, -156], [7, -157], [12, -148], [12, -134], [7, -127], [-5, -127], [-10, -134], [-11, -148]], 4), piel, {degradado: deAtrasA(-11, 12, r.pielSombra, piel)})
            : P(`${n}_mano_${id}`, curva([[-7, -158], [6, -159], [10, -146], [10, -134], [6, -124], [-1, -122], [-6, -128], [-8, -142]], 4), piel,
                {degradado: deAtrasA(-8, 10, r.pielSombra, piel)});
        const pulgar = gesto.puno
            ? P(`${n}_pulgar_${id}`, curva([[-4, -146], [9, -146], [12, -141], [8, -138], [-3, -139]], 3), piel)
            : P(`${n}_pulgar_${id}`, curva([[6, -154], [12, -147], [13, -139], [9, -137], [6, -144]], 3), piel);
        return G(`${n}_brazo_${id}`, [0, 0], [
            tubo(`${n}_brazo_${id}_t`, [[-3, -268], [-2, -212], [3, -160]], 21, 17, tela, {degradado: deAtrasA(-13, 11, r.ropaSombra, tela)}),
            ...(gesto.bolsillo ? [] : [mano, pulgar])], {pivote: [-3, -266], claves: {rotacion: pista(d, (t) => k2((lejos ? -1 : 1) * (1.2 * resp(t)) + (lejos ? 9 : -3) + extra(t) + 16 * zancada(t, lejos)), 50)}});   // el de atras, un poco hacia atras: las manos no se juntan (regla 2)
    };
    // ---------------------------------------------------------------- torso, cadera y cuello
    const torso = P(`${n}_torso`, curva([[-22, -284], [2, -290], [20, -282], [27, -258], [25, -222], [20, -176], [-18, -170], [-26, -214], [-28, -256]], 5), r.ropa,
        {degradado: deAtrasA(-28, 27, r.ropaSombra, r.ropa)});
    const cadera = P(`${n}_cadera`, curva([[-19, -182], [19, -186], [22, -160], [-21, -156]], 3), r.pantalon, {degradado: deAtrasA(-21, 22, r.pantalonSombra, r.pantalon)});
    const cuello = tubo(`${n}_cuello`, [[2, -280], [4, -298], [5, -306]], 17, 16, r.pielSombra, {degradado: deAtrasA(-6, 13, r.pielSombra, r.piel)});
    const bufanda = r.bufanda ? [
        P(`${n}_bufanda`, curva([[-12, -296], [12, -298], [18, -284], [-4, -276], [-16, -282]], 4), r.bufanda, {degradado: deAtrasA(-16, 18, r.bufandaSombra, r.bufanda)}),
        G(`${n}_bufanda_punta`, [0, 0], [P(`${n}_bufanda_p`, curva([[-14, -290], [-8, -284], [-30, -262], [-46, -258], [-40, -270]], 4), r.bufandaSombra)],
            {pivote: [-12, -287], claves: {rotacion: pista(d, (t) => k2(-6 * viento + 9 * viento * ola(t, 900) + 3 * ola(t, 1700)), 50)}})] : [];
    // ---------------------------------------------------------------- cabeza
    const craneo = P(`${n}_cabeza`, curva(hs([[-31, 2], [-29, -20], [-15, -35], [6, -37], [22, -30], [30, -16], [31, -5], [39, 6], [33, 10], [33, 16], [31, 19], [32, 23], [27, 30], [15, 35], [1, 31], [-14, 23], [-27, 13]]), 5),
        r.piel, {degradado: deAtrasA(H[0] - 31, H[0] + 36, r.pielSombra, r.piel)});
    const oreja = G(`${n}_oreja`, [0, 0], [E(`${n}_oreja_f`, ...h(-5, 4), 6, 9, r.piel, {degradado: deAtrasA(H[0] - 11, H[0] + 1, r.pielSombra, r.piel)}), E(`${n}_oreja_i`, ...h(-4, 4), 2.6, 5, r.pielSombra)]);
    const ojo = [E(`${n}_ojo_b`, ...h(21, -5), 5.2, 3.8, "#fbf6f0"), C(`${n}_iris`, ...h(23, -5), 3.2, r.iris, 16), C(`${n}_pupila`, ...h(23.6, -5), 1.6, "#120c10", 12),
        C(`${n}_brillo`, ...h(24.6, -6.4), 0.9, "#ffffff", 8),
        P(`${n}_pestana`, hs([[15.5, -7.5], [21, -9.6], [26.6, -7.2], [26.6, -6.2], [21, -8.2], [15.5, -6.4]]), "#2a1a1e")];
    const parpado = P(`${n}_parpado`, curva(hs([[15, -6], [21, -10], [27, -6], [21, -1.2]]), 3), r.piel, {opacidad: 0,
        claves: {opacidad: pista(d, (t) => (parpadeos.some((p) => t >= p && t < p + 140) ? 1 : 0), 20)}});
    const ceja = P(`${n}_ceja`, curva(hs([[15, -15], [22, -17.5], [28, -14.5], [27.5, -13], [21.5, -15.6], [15, -13.4]]), 3), r.pelo);
    const mejilla = E(`${n}_mejilla`, ...h(16, 9), 7, 4, "rgba(220,110,100,0.28)");
    const abierta = (t) => habla.some(([a, b]) => t >= a && t < b && Math.sin((t - a) / 95) > -0.2);
    const boca = [P(`${n}_labios`, curva(hs([[27, 19.2], [33, 18.2], [33, 20.4], [27, 20.6]]), 2), r.labios, {claves: {opacidad: pista(d, (t) => (abierta(t) ? 0 : 1), 50)}}),
        E(`${n}_boca_ab`, ...h(30.5, 20), 3.2, 3.4, "#4a1a22", {opacidad: 0, claves: {opacidad: pista(d, (t) => (abierta(t) ? 1 : 0), 50)}})];
    const peloAtras = r.peloTipo === "largo" ? [G(`${n}_pelo_atras`, [0, 0], [
        P(`${n}_pelo_atras_f`, curva(hs([[-24, -28], [-4, -40], [12, -36], [-6, -14], [-12, 18], [-10, 58], [-16, 74], [-30, 70], [-40, 42], [-38, 0]]), 5), r.pelo,
            {degradado: deAtrasA(H[0] - 40, H[0] + 12, r.pelo, r.peloLuz)})], {pivote: h(-10, -32), claves: {rotacion: pista(d, (t) => k2(-2 * viento + 2.5 * viento * ola(t, 1100) + 0.8 * ola(t, 2300)), 50)}})] : [];
    const peloDelante = r.peloTipo === "largo"
        ? [P(`${n}_pelo`, curva(hs([[-34, 4], [-32, -22], [-17, -39], [6, -42], [25, -33], [33, -18], [26, -19], [16, -27], [3, -25], [-10, -18], [-20, -4], [-24, 14]]), 5), r.pelo,
            {degradado: lin(h(-30, 0), h(30, -30), [[0, r.pelo], [0.7, r.peloLuz], [1, r.peloLuz]])}),
            P(`${n}_pelo_brillo`, curva(hs([[-14, -33], [4, -38], [16, -33], [4, -34], [-10, -29]]), 3), "rgba(255,230,200,0.22)", {mezcla: "pantalla", desenfoque: 2})]
        : [P(`${n}_pelo`, curva(hs([[-32, 4], [-31, -20], [-17, -38], [6, -41], [25, -33], [32, -19], [24, -22], [10, -28], [-6, -24], [-15, -14], [-21, 6]]), 5), r.pelo,
            {degradado: lin(h(-30, 0), h(30, -30), [[0, r.pelo], [0.7, r.peloLuz], [1, r.peloLuz]])}),
            P(`${n}_patilla`, hs([[-6, -6], [0, -6], [1, 4], [-5, 4]]), r.pelo)];
    // gorra: copa redonda sobre el pelo y la visera hacia adelante
    const gorra = r.gorra ? [P(`${n}_gorra`, curva(hs([[-33, -4], [-32, -24], [-17, -42], [6, -46], [24, -38], [32, -22], [32, -13], [-33, -7]]), 5), r.gorra,
            {degradado: lin(h(-30, 0), h(30, -30), [[0, r.gorraSombra || r.gorra], [0.65, r.gorra], [1, r.gorra]])}),
        P(`${n}_visera`, curva(hs([[22, -19], [44, -17], [51, -12], [44, -9.5], [22, -11.5]]), 3), r.gorraSombra || r.gorra)] : [];
    const cabeza = G(`${n}_cab`, [0, 0], [...peloAtras, craneo, ...(r.peloTipo === "largo" ? [] : [oreja]), mejilla, ...ojo, parpado, ceja, ...boca, ...peloDelante, ...gorra],
        {pivote: [4, -300], claves: {rotacion: pista(d, (t) => k2(1.2 * ola(t, 4100) - 0.6 * resp(t)), 100)}});
    // ---------------------------------------------------------------- todo junto: lo de arriba respira (sube y baja con la cadera fija)
    const sube = (t) => k2(-1.6 * (resp(t) + 1) / 2);
    // el brazo de atras va detras de TODO el cuerpo (tambien de las piernas), pero respira con lo de arriba
    const atras = G(`${n}_atras`, [0, 0], [brazo("tras", true)], {claves: {y: pista(d, sube, 100)}});
    const arriba = G(`${n}_arriba`, [0, 0], [torso, cuello, ...bufanda, cabeza, brazo("del", false)],
        {claves: {y: pista(d, sube, 100)}});
    const cuerpo = [atras, pierna("tras", -5, r.pantalonSombra, r.pantalonSombra, "#2a2026"), cadera, pierna("del", 4, r.pantalon, r.pantalonSombra, r.zapatos), arriba];
    const fig = G(n, [x, y], [bordeLuz(G(`${n}_sil`, [0, 0], cuerpo), borde, [2.4, -0.6], {desenfoque: 1.6, opacidad: 0.75}), ...cuerpo], {escala: espejo ? [-e, e] : e});
    return sombra ? [sombraPiso(`${n}_sombra`, x, y, 120 * e, {dx: (espejo ? 1 : -1) * 30 * e}), fig] : [fig];
}

// dos paletas de ejemplo (originales)
export const ROPA_LUZ = {
    ella: {piel: "#f2b89a", pielSombra: "#b9767a", labios: "#b8505a", iris: "#5a3a2a", pelo: "#3a1e22", peloLuz: "#8a4a3a", peloTipo: "largo",
        ropa: "#e8a23a", ropaSombra: "#9a5a46", pantalon: "#3a3a5e", pantalonSombra: "#24223e", zapatos: "#6a3a3a", bufanda: "#d8504a", bufandaSombra: "#8a2e3e"},
    el: {piel: "#c98a66", pielSombra: "#8a5658", labios: "#8a4a44", iris: "#2a1a14", pelo: "#1e1418", peloLuz: "#5a3a34", peloTipo: "corto",
        ropa: "#3a8a8a", ropaSombra: "#24506a", pantalon: "#4a4038", pantalonSombra: "#2a2428", zapatos: "#3a2a24"}};
