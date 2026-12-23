// Personajes y utileria 100% propios para "El rey desnudo (version propia)".
// Convencion del editor: pies en y = 0, centrado en x = 0, mirando a la derecha (+x), y negativa hacia arriba.
// Estilo: papel recortado de libro de cuentos (formas redondeadas sin esquinas rigidas, paleta calida real).
import {conAcciones, fase, lim, max0, pts2, r2, rect, S, C, PI, T0, trazo, lineal, radial} from "../comun/papel.mjs";

// Poligono ovalado/capsula suave para extremidades y torsos redondeados (regla 8)
function capsula(x0, y0, x1, y1, rA, rB = rA, pasos = 6) {
    const dx = x1 - x0, dy = y1 - y0, ang = Math.atan2(dy, dx), pts = [];
    for (let i = 0; i <= pasos; i++) {
        const a = ang + PI / 2 + (PI * i) / pasos;
        pts.push([x0 + rA * C(a), y0 + rA * S(a)]);
    }
    for (let i = 0; i <= pasos; i++) {
        const a = ang - PI / 2 + (PI * i) / pasos;
        pts.push([x1 + rB * C(a), y1 + rB * S(a)]);
    }
    return pts2(pts);
}

// Corona real de 5 puntas con rubi central y perlas
function coronaReal(ox = 0, oy = -230, esc = 1) {
    const s = (x, y) => [r2(ox + x * esc), r2(oy + y * esc)];
    return {
        nombre: "corona",
        partes: [
            {nombre: "corona_base", color: "#e8b93c", borde: T0,
                poligono: [s(-16, 4), s(-18, -14), s(-9, -6), s(-4, -20), s(3, -7), s(10, -21), s(14, -7), s(20, -15), s(17, 4)]},
            {nombre: "corona_banda", color: "#c9921e", borde: T0,
                poligono: [s(-16, 5), s(17, 5), s(17, -1), s(-16, -1)]},
            {nombre: "corona_rubi", en: s(2, 2), elipse: [r2(4 * esc), r2(2.6 * esc)], color: "#b82438", borde: T0},
            {nombre: "corona_perla1", en: s(-18, -15), circulo: {r: r2(2.4 * esc), lados: 8}, color: "#fff5d6", borde: T0},
            {nombre: "corona_perla2", en: s(-4, -21), circulo: {r: r2(2.7 * esc), lados: 8}, color: "#fff5d6", borde: T0},
            {nombre: "corona_perla3", en: s(10, -22), circulo: {r: r2(2.7 * esc), lados: 8}, color: "#fff5d6", borde: T0},
            {nombre: "corona_perla4", en: s(20, -16), circulo: {r: r2(2.4 * esc), lados: 8}, color: "#fff5d6", borde: T0},
        ],
    };
}

// ------------------------------------------------------------------ 1 y 2. EL EMPERADOR (gala y ropa interior)
const NEUTRO_EMP = {
    cuerpo: {y: 0, rotacion: 0},
    cabeza: {rotacion: 0},
    manto: {rotacion: 0},
    muslo_del: {rotacion: 0}, espinilla_del: {rotacion: 0},
    muslo_tras: {rotacion: 0}, espinilla_tras: {rotacion: 0},
    brazo_del: {rotacion: 0}, antebrazo_del: {rotacion: -10},
    brazo_tras: {rotacion: 0}, antebrazo_tras: {rotacion: -8},
};

function partesEmperador({ropaInterior = false} = {}) {
    const piel = "#f4c7a4", pielOsc = "#dfab86";
    const tela = ropaInterior ? "#f7f1e1" : "#f2d894";
    const telaLejos = ropaInterior ? "#e2d9c3" : "#d6b972";
    const manga = ropaInterior ? "#f7f1e1" : "#a82436";
    const mangaLejos = ropaInterior ? "#e2d9c3" : "#7e1827";

    const pierna = (id, lejos) => {
        const c = lejos ? telaLejos : tela;
        const zap = ropaInterior
            ? {nombre: `zapato_${id}`, partes: [
                {nombre: `pantufla_${id}`, color: "#b6263a", borde: T0,
                    poligono: [[-9, -11], [7, -11], [19, -5], [20, 0], [-10, 0]]},
                {nombre: `pompon_${id}`, en: [14, -10], circulo: {r: 3.4, lados: 10}, color: "#f2c94c", borde: T0},
            ]}
            : {nombre: `zapato_${id}`, partes: [
                {nombre: `zap_${id}`, color: "#2c1e1a", borde: T0,
                    poligono: [[-9, -12], [7, -12], [20, -4], [20, 0], [-9, 0]]},
                {nombre: `hebilla_${id}`, color: "#e8b93c", borde: T0,
                    poligono: [[4, -11], [11, -11], [11, -6], [4, -6]]},
            ]};
        const rayas = ropaInterior
            ? [rect(`raya_m1_${id}`, -7, -96, 7, -92, "#9ec2d8"),
                rect(`raya_m2_${id}`, -6, -78, 6, -74, "#9ec2d8")]
            : [];
        const rayasEsp = ropaInterior
            ? [rect(`raya_e1_${id}`, -5, -44, 5, -40, "#9ec2d8"),
                rect(`raya_e2_${id}`, -5, -24, 5, -20, "#9ec2d8"),
                rect(`puno_p_${id}`, -6, -13, 6, -9, "#d8cfb8")]
            : [rect(`media_${id}`, -5, -52, 5, -10, lejos ? "#e4dcc8" : "#faf4e6")];
        return {
            nombre: `muslo_${id}`, pivote: [0, -104], color: c, borde: T0,
            poligono: capsula(0, -104, 0, -56, 10, 7.5),
            partes: [
                ...rayas,
                {nombre: `espinilla_${id}`, pivote: [0, -56], color: c, borde: T0,
                    poligono: capsula(0, -56, 0, -10, 7, 5.5),
                    partes: [...rayasEsp, zap]},
            ],
        };
    };

    const brazo = (id, lejos) => ({
        nombre: `brazo_${id}`, pivote: [2, -172], color: lejos ? mangaLejos : manga, borde: T0,
        poligono: capsula(2, -172, 2, -138, 8.5, 7),
        partes: [
            {nombre: `antebrazo_${id}`, pivote: [2, -138], color: lejos ? mangaLejos : manga, borde: T0,
                poligono: capsula(2, -138, 2, -106, 6.8, 5.5),
                partes: [
                    ...(ropaInterior ? [rect(`puno_${id}`, -4, -110, 8, -105, "#dcd2bc")]
                        : [rect(`puno_${id}`, -5, -111, 9, -104, "#f7f1e1")]),
                    {nombre: `mano_${id}`, en: [2, -102], elipse: [6, 5.5], color: lejos ? pielOsc : piel, borde: T0},
                ]},
        ],
    });

    const torso = ropaInterior
        ? {
            nombre: "torso", color: "#f7f1e1", borde: T0,
            // Silueta regordeta redondeada (regla 8)
            poligono: [[-18, -182], [12, -182], [22, -162], [26, -134], [20, -104], [-18, -104], [-22, -142]],
            partes: [
                rect("raya_t1", -19, -168, 21, -164, "#9ec2d8"),
                rect("raya_t2", -21, -150, 24, -146, "#9ec2d8"),
                rect("raya_t3", -20, -132, 25, -128, "#9ec2d8"),
                rect("raya_t4", -19, -116, 22, -112, "#9ec2d8"),
                rect("tapeta", 12, -180, 17, -134, "#ebe2cc"),
                {nombre: "bot1", en: [15, -170], circulo: {r: 2.1, lados: 8}, color: "#b89f78", borde: T0},
                {nombre: "bot2", en: [16, -156], circulo: {r: 2.1, lados: 8}, color: "#b89f78", borde: T0},
                {nombre: "bot3", en: [16, -142], circulo: {r: 2.1, lados: 8}, color: "#b89f78", borde: T0},
            ],
        }
        : {
            nombre: "torso", color: "#a82436", borde: T0,
            poligono: [[-18, -184], [14, -184], [24, -162], [27, -134], [21, -102], [-19, -102], [-22, -142]],
            partes: [
                // Banda diagonal dorada real
                {nombre: "banda_real", color: "#e8b93c", borde: T0,
                    poligono: [[-14, -182], [-5, -182], [22, -114], [14, -106]]},
                // Cuello de encaje blanco
                {nombre: "chorrera", color: "#fbf6eb", borde: T0,
                    poligono: [[4, -184], [17, -184], [18, -166], [8, -162], [3, -172]]},
                // Medalla
                {nombre: "medalla", en: [10, -154], circulo: {r: 6, lados: 12}, color: "#f6d55c", borde: T0},
                {nombre: "medalla_c", en: [10, -154], circulo: {r: 2.6, lados: 8}, color: "#b82436", borde: T0},
                // Cinturon real
                rect("cinturon", -20, -114, 22, -104, "#d9a226"),
                {nombre: "hebilla_c", en: [13, -109], elipse: [5, 4.5], color: "#fff0b3", borde: T0},
                // Botones dorados
                ...[0, 1, 2].map((k) => ({nombre: `bot_r${k}`, en: [19, -166 + k * 16], circulo: {r: 2.4, lados: 8}, color: "#f6d55c", borde: T0})),
            ],
        };

    // Manto real con cuello de armino (solo gala)
    const manto = ropaInterior ? [] : [{
        nombre: "manto", pivote: [-10, -180],
        partes: [
            {nombre: "manto_tela", color: "#781426", borde: T0,
                poligono: [[-14, -182], [-4, -182], [-18, -28], [-44, -22], [-34, -110]]},
            {nombre: "manto_armino", color: "#fbf6ec", borde: T0,
                poligono: [[-18, -184], [10, -184], [8, -172], [-22, -168]]},
            {nombre: "manto_borde", color: "#fbf6ec", borde: T0,
                poligono: [[-44, -22], [-18, -28], [-19, -37], [-43, -31]]},
            ...[0, 1, 2].map((k) => ({nombre: `mota_arm${k}`, en: [-12 + k * 8, -176], circulo: {r: 1.5, lados: 6}, color: "#2b211d", borde: T0})),
        ],
    }];

    const cabeza = {
        nombre: "cabeza", pivote: [2, -186],
        partes: [
            {nombre: "cuello", color: pielOsc, borde: T0, poligono: [[-6, -192], [8, -192], [8, -180], [-6, -180]]},
            // Rizos laterales empolvados detras
            {nombre: "pelo_atras", en: [-11, -206], elipse: [10, 14], color: "#ebe6dc", borde: T0},
            {nombre: "craneo", en: [5, -208], elipse: [18, 20], color: piel, borde: T0},
            // Nariz aguilena simpatica
            {nombre: "nariz", color: "#eab38f", borde: T0, poligono: [[21, -214], [29, -205], [21, -201]]},
            // Mejilla sonrosada
            {nombre: "mejilla", en: [14, -201], elipse: [5.5, 3.6], color: "rgba(222,108,96,0.42)", borde: T0},
            // Ojo expresivo
            {nombre: "ojo_blanco", en: [16, -212], elipse: [3.6, 4], color: "#ffffff", borde: T0},
            {nombre: "ojo", en: [17, -212], elipse: [2.1, 2.5], color: "#231915", borde: T0},
            {nombre: "ceja", color: "#d8d1c4", borde: T0, poligono: [[11, -220], [21, -221], [21, -218], [11, -217]]},
            // Bigote rizado pomposo
            {nombre: "bigote", color: "#e8e2d6", borde: T0,
                poligono: [[10, -200], [22, -202], [31, -205], [28, -198], [18, -195], [10, -197]]},
            {nombre: "boca", color: "#8e3a38", borde: T0, poligono: [[15, -196], [22, -196.4], [22, -194.6], [15, -194.4]]},
            // Rizo sobre oreja
            {nombre: "pelo_lado", en: [-6, -214], elipse: [8, 10], color: "#f4f0e8", borde: T0},
            coronaReal(2, -228, 1.0),
        ],
    };

    return [{
        nombre: "cuerpo", pivote: [0, -104],
        partes: [
            ...manto,
            brazo("tras", true),
            pierna("tras", true),
            torso,
            pierna("del", false),
            cabeza,
            brazo("del", false),
        ],
    }];
}

function accionesEmperador() {
    return [
        {nombre: "Quieto", dur: 2200, pose: (tl, d) => {
            const p = fase(tl, d);
            return {cuerpo: {y: -1.2 * S(p)}, cabeza: {rotacion: -2 + 1.8 * S(p)}, manto: {rotacion: 1.5 * S(p)},
                brazo_del: {rotacion: 3 * S(p)}, brazo_tras: {rotacion: -2 * S(p)}};
        }},
        {nombre: "Caminar", dur: 1100, pose: (tl, d) => {
            const p = fase(tl, d);
            return {
                muslo_del: {rotacion: -20 * S(p)}, espinilla_del: {rotacion: 24 * max0(S(p))},
                muslo_tras: {rotacion: 20 * S(p)}, espinilla_tras: {rotacion: 24 * max0(-S(p))},
                brazo_del: {rotacion: 18 * S(p)}, antebrazo_del: {rotacion: -20},
                brazo_tras: {rotacion: -18 * S(p)}, antebrazo_tras: {rotacion: -14},
                cuerpo: {y: -3 * Math.abs(C(p)), rotacion: -3},
                cabeza: {rotacion: -5 + 2 * S(p)},
                manto: {rotacion: 7 + 4 * S(p)},
            };
        }},
        {nombre: "Orgulloso", dur: 1100, pose: (tl, d) => {
            const p = fase(tl, d);
            return {
                muslo_del: {rotacion: -22 * S(p)}, espinilla_del: {rotacion: 26 * max0(S(p))},
                muslo_tras: {rotacion: 22 * S(p)}, espinilla_tras: {rotacion: 26 * max0(-S(p))},
                brazo_del: {rotacion: -18 + 8 * S(p)}, antebrazo_del: {rotacion: -45},
                brazo_tras: {rotacion: 14 - 8 * S(p)}, antebrazo_tras: {rotacion: -20},
                cuerpo: {y: -3.5 * Math.abs(C(p)), rotacion: -6},
                cabeza: {rotacion: -11 + 2 * S(p)},
                manto: {rotacion: 9 + 5 * S(p)},
            };
        }},
        {nombre: "Admirar", dur: 2000, pose: (tl, d) => {
            const p = fase(tl, d);
            return {
                cuerpo: {y: -1 * S(p), rotacion: -4 * S(p)},
                cabeza: {rotacion: -6 + 6 * S(p)},
                brazo_del: {rotacion: -50 - 12 * S(p)}, antebrazo_del: {rotacion: -65 + 15 * S(p)},
                brazo_tras: {rotacion: 18}, antebrazo_tras: {rotacion: -30},
            };
        }},
        {nombre: "Temblar", dur: 1600, pose: (tl, d) => {
            const p = fase(tl, d), vib = tl < 900 ? 2.8 * S(tl * 0.08) : 0, a = lim((tl - 900) / 500);
            return {
                cuerpo: {y: 2 * (1 - a), rotacion: vib - 6 * a},
                cabeza: {rotacion: 8 * (1 - a) - 12 * a + vib},
                brazo_del: {rotacion: -10 * (1 - a) - 20 * a}, antebrazo_del: {rotacion: -45},
                brazo_tras: {rotacion: 12 * a},
            };
        }},
    ];
}

export const assetEmperadorGala = () => conAcciones("Emperador (gala)", partesEmperador({ropaInterior: false}), accionesEmperador(), NEUTRO_EMP);
export const assetEmperadorDesfile = () => conAcciones("Emperador (ropa interior)", partesEmperador({ropaInterior: true}), accionesEmperador(), NEUTRO_EMP);

// ------------------------------------------------------------------ Constructor generico propio de personajes de cuento
const NEUTRO_FIG = {
    cuerpo: {y: 0, rotacion: 0},
    cabeza: {rotacion: 0},
    capa: {rotacion: 0},
    muslo_del: {rotacion: 0}, espinilla_del: {rotacion: 0},
    muslo_tras: {rotacion: 0}, espinilla_tras: {rotacion: 0},
    brazo_del: {rotacion: 0}, antebrazo_del: {rotacion: -10},
    brazo_tras: {rotacion: 0}, antebrazo_tras: {rotacion: -8},
};

function figuraCuento(r) {
    const piel = r.piel || "#f0c29e", pielOsc = r.pielOsc || "#d9a57e";
    const alto = r.alto || 1;       // escala de piernas/torso para variar estatura (forastero alto vs bajo)
    const ancho = r.ancho || 1;
    const Sx = (x) => r2(x * ancho), Sy = (y) => r2(y * alto);

    const caderaY = Sy(-104), rodillaY = Sy(-54), hombroY = Sy(-174), codoY = Sy(-140), manoY = Sy(-106), cuelloY = Sy(-186);

    const pierna = (id, lejos) => {
        const c = r.tunica ? (lejos ? r.mediasOsc || "#c6bca6" : r.medias || "#e2d9c5") : (lejos ? r.pantalonOsc : r.pantalon);
        return {
            nombre: `muslo_${id}`, pivote: [0, caderaY], color: c, borde: T0,
            poligono: capsula(0, caderaY, 0, rodillaY, 7.5 * ancho, 6 * ancho),
            partes: [{
                nombre: `espinilla_${id}`, pivote: [0, rodillaY], color: c, borde: T0,
                poligono: capsula(0, rodillaY, 0, -9, 5.8 * ancho, 4.6 * ancho),
                partes: [{
                    nombre: `zapato_${id}`, color: r.zapatos || "#2e221b", borde: T0,
                    poligono: [[-7, -10], [6, -10], [18, -3], [18, 0], [-7, 0]],
                }],
            }],
        };
    };

    const brazo = (id, lejos) => ({
        nombre: `brazo_${id}`, pivote: [0, hombroY], color: lejos ? r.mangaOsc : r.manga, borde: T0,
        poligono: capsula(0, hombroY, 0, codoY, 6.8 * ancho, 5.6 * ancho),
        partes: [{
            nombre: `antebrazo_${id}`, pivote: [0, codoY], color: lejos ? r.mangaOsc : r.manga, borde: T0,
            poligono: capsula(0, codoY, 0, manoY, 5.4 * ancho, 4.4 * ancho),
            partes: [
                {nombre: `mano_${id}`, en: [0, manoY + 4], elipse: [5.2, 4.8], color: lejos ? pielOsc : piel, borde: T0},
                ...(r.propMano && id === "del" ? r.propMano(manoY) : []),
            ],
        }],
    });

    const torso = {
        nombre: "torso", color: r.torso, borde: T0,
        poligono: [
            [Sx(-14), cuelloY + 4], [Sx(12), cuelloY + 4], [Sx(16), hombroY + 12],
            [Sx(15), caderaY + 4], [Sx(-15), caderaY + 4], [Sx(-17), (hombroY + caderaY) / 2],
        ],
        partes: [
            ...(r.chaleco ? [{nombre: "chaleco", color: r.chaleco, borde: T0,
                poligono: [[Sx(-4), cuelloY + 6], [Sx(12), cuelloY + 6], [Sx(14), caderaY + 2], [Sx(-2), caderaY + 2]]}] : []),
            ...(r.cuelloBlanco ? [{nombre: "cuello_b", color: "#f9f4e8", borde: T0,
                poligono: [[Sx(1), cuelloY + 4], [Sx(13), cuelloY + 4], [Sx(11), cuelloY + 18], [Sx(3), cuelloY + 14]]}] : []),
            ...(r.cadena ? [trazo("cadena_oro", [[Sx(-8), cuelloY + 10], [Sx(2), cuelloY + 26], [Sx(12), cuelloY + 12]], 3.2, "#e8b93c")] : []),
            ...(r.cinto ? [rect("cinto", Sx(-15), caderaY - 6, Sx(15), caderaY + 2, r.cinto)] : []),
            ...(r.tunica ? [{nombre: "falda_tunica", color: r.tunica, borde: T0,
                poligono: [[Sx(-16), caderaY - 2], [Sx(15), caderaY - 2], [Sx(24), -14], [Sx(-24), -14]]}] : []),
            ...(r.faldon ? [{nombre: "faldon", color: r.faldon, borde: T0,
                poligono: [[Sx(-16), caderaY], [Sx(4), caderaY], [Sx(-4), rodillaY + 6], [Sx(-22), rodillaY + 2]]}] : []),
        ],
    };

    const capa = r.capa ? [{
        nombre: "capa", pivote: [Sx(-8), cuelloY + 6], color: r.capa, borde: T0,
        poligono: [[Sx(-10), cuelloY + 6], [Sx(-2), cuelloY + 6], [Sx(-16), rodillaY + 16], [Sx(-32), rodillaY + 8]],
    }] : [];

    const headY = cuelloY - 20;
    const accesoriosCabeza = [];
    if (r.sombreroPluma) {
        accesoriosCabeza.push(
            {nombre: "somb_pluma", color: r.sombreroPluma, borde: T0,
                poligono: [[-10, headY - 26], [-24, headY - 46], [-12, headY - 44], [-4, headY - 24]]},
            {nombre: "somb_copa", color: r.sombreroColor || "#2c2438", borde: T0,
                poligono: [[-12, headY - 12], [-9, headY - 32], [11, headY - 34], [18, headY - 12]]},
            {nombre: "somb_ala", color: r.sombreroColor || "#2c2438", borde: T0,
                poligono: [[-24, headY - 12], [28, headY - 14], [26, headY - 8], [-22, headY - 7]]},
        );
    }
    if (r.boina) {
        accesoriosCabeza.push(
            {nombre: "boina", en: [2, headY - 17], elipse: [20, 9], color: r.boina, borde: T0},
            {nombre: "boina_banda", color: "#3d1e26", borde: T0, poligono: [[-13, headY - 13], [17, headY - 13], [16, headY - 9], [-12, headY - 9]]},
        );
    }
    if (r.gorroSabio) {
        accesoriosCabeza.push(
            {nombre: "gorro_sabio", color: r.gorroSabio, borde: T0,
                poligono: [[-14, headY - 10], [-12, headY - 28], [4, headY - 34], [18, headY - 26], [19, headY - 10]]},
            rect("gorro_borde", -15, headY - 13, 19, headY - 8, "#d9a226"),
        );
    }
    if (r.peluca) {
        accesoriosCabeza.push(
            {nombre: "peluca_top", en: [3, headY - 14], elipse: [17, 11], color: "#f2eee6", borde: T0},
            {nombre: "peluca_r1", en: [-11, headY - 2], elipse: [7, 10], color: "#e5dfd3", borde: T0},
            {nombre: "peluca_r2", en: [-13, headY + 10], elipse: [5, 7], color: "#e5dfd3", borde: T0},
        );
    }
    if (r.peinadoAlto) {
        accesoriosCabeza.push(
            {nombre: "peinado_alto", en: [0, headY - 22], elipse: [16, 18], color: "#efe9dc", borde: T0},
            {nombre: "peinado_lazo", color: "#c94a5e", borde: T0, poligono: [[-4, headY - 38], [6, headY - 43], [10, headY - 35], [0, headY - 33]]},
        );
    }
    if (r.gorroPueblo) {
        accesoriosCabeza.push(
            {nombre: "gorro_p", color: r.gorroPueblo, borde: T0,
                poligono: [[-15, headY - 8], [-12, headY - 24], [8, headY - 26], [18, headY - 14], [16, headY - 8]]},
        );
    }

    const cabeza = {
        nombre: "cabeza", pivote: [2, cuelloY],
        partes: [
            {nombre: "cuello", color: pielOsc, borde: T0, poligono: [[-5, cuelloY - 6], [6, cuelloY - 6], [6, cuelloY + 5], [-5, cuelloY + 5]]},
            ...(r.peloAtras ? [{nombre: "pelo_atras", en: [-9, headY + 2], elipse: [10, 14], color: r.pelo, borde: T0}] : []),
            {nombre: "craneo", en: [4, headY], elipse: [15, 17.5], color: piel, borde: T0},
            ...(r.barbaLarga ? [{nombre: "barba", color: r.barbaLarga, borde: T0,
                poligono: [[-2, headY + 4], [18, headY + 2], [20, headY + 18], [13, headY + 42], [4, headY + 46], [-4, headY + 28]]}] : []),
            ...(r.perilla ? [{nombre: "perilla", color: r.pelo, borde: T0,
                poligono: [[12, headY + 12], [21, headY + 12], [18, headY + 23], [12, headY + 19]]}] : []),
            {nombre: "nariz", color: pielOsc, borde: T0, poligono: [[17, headY - 5], [24 + (r.narizLarga || 0), headY + 2], [17, headY + 4]]},
            {nombre: "ojo", en: [14, headY - 3], elipse: [2.3, 2.7], color: "#1d1512", borde: T0},
            ...(r.lentes ? [
                {nombre: "lente", en: [15, headY - 3], circulo: {r: 5.5, lados: 12}, color: "rgba(220,240,255,0.35)", borde: "#c9921e"},
            ] : []),
            {nombre: "ceja", color: r.pelo || "#4a382c", borde: T0, poligono: [[10, headY - 10], [18, headY - 11], [18, headY - 9], [10, headY - 8]]},
            {nombre: "mejilla", en: [11, headY + 5], elipse: [4.2, 2.6], color: "rgba(218,108,96,0.35)", borde: T0},
            {nombre: "boca", color: "#8c3a36", borde: T0, poligono: [[13, headY + 10], [20, headY + 9.2], [20, headY + 11.2], [13, headY + 11.4]]},
            ...(!r.peluca && !r.peinadoAlto && !r.gorroSabio && !r.boina && !r.sombreroPluma ? [{
                nombre: "pelo", color: r.pelo || "#4a382c", borde: T0,
                poligono: [[-11, headY - 2], [-7, headY - 18], [8, headY - 20], [18, headY - 12], [16, headY - 8], [4, headY - 13], [-6, headY - 8]],
            }] : []),
            ...accesoriosCabeza,
        ],
    };

    return [{
        nombre: "cuerpo", pivote: [0, caderaY],
        partes: [
            ...capa,
            brazo("tras", true),
            pierna("tras", true),
            torso,
            pierna("del", false),
            cabeza,
            brazo("del", false),
        ],
    }];
}

function accionesBaseFig(extra = []) {
    return [
        {nombre: "Quieto", dur: 2200, pose: (tl, d) => {
            const p = fase(tl, d);
            return {cuerpo: {y: -0.8 * S(p)}, cabeza: {rotacion: 1.5 * S(p)}, brazo_del: {rotacion: 2.5 * S(p)}, brazo_tras: {rotacion: -2 * S(p)}};
        }},
        {nombre: "Caminar", dur: 1000, pose: (tl, d) => {
            const p = fase(tl, d);
            return {
                muslo_del: {rotacion: -22 * S(p)}, espinilla_del: {rotacion: 26 * max0(S(p))},
                muslo_tras: {rotacion: 22 * S(p)}, espinilla_tras: {rotacion: 26 * max0(-S(p))},
                brazo_del: {rotacion: 18 * S(p)}, brazo_tras: {rotacion: -18 * S(p)},
                cuerpo: {y: -2.2 * Math.abs(C(p))}, capa: {rotacion: 8 + 4 * S(p)},
            };
        }},
        ...extra,
    ];
}

// 3. FORASTERO ALTO
export const assetForasteroAlto = () => conAcciones("Forastero alto", figuraCuento({
    alto: 1.07, ancho: 0.88,
    pelo: "#2a1f28", narizLarga: 4, perilla: true,
    torso: "#3a284c", chaleco: "#c68e32", manga: "#3a284c", mangaOsc: "#261834",
    pantalon: "#2a2034", pantalonOsc: "#1c1524", faldon: "#3a284c", capa: "#57294a",
    cuelloBlanco: true, sombreroColor: "#2c1e38", sombreroPluma: "#e8b93c",
}), accionesBaseFig([
    {nombre: "Reverencia", dur: 2000, pose: (tl, d) => {
        const p = fase(tl, d), a = 0.5 - 0.5 * C(p), inc = 38 * a;
        return {cuerpo: {rotacion: inc, y: 4 * a},
            muslo_del: {rotacion: -inc}, muslo_tras: {rotacion: -inc},
            cabeza: {rotacion: 14 * a},
            brazo_del: {rotacion: -55 * a}, antebrazo_del: {rotacion: -30 * a},
            brazo_tras: {rotacion: 25 * a}, capa: {rotacion: -26 * a}};
    }},
    {nombre: "Tejer", dur: 1200, pose: (tl, d) => {
        const p = fase(tl, d);
        return {cuerpo: {rotacion: 6}, cabeza: {rotacion: 8 + 4 * S(p)},
            brazo_del: {rotacion: -62 + 16 * S(p)}, antebrazo_del: {rotacion: -52 - 20 * C(p)},
            brazo_tras: {rotacion: -50 - 16 * S(p)}, antebrazo_tras: {rotacion: -48 + 20 * C(p)}};
    }},
]), NEUTRO_FIG);

// 4. FORASTERO BAJO
export const assetForasteroBajo = () => conAcciones("Forastero bajo", figuraCuento({
    alto: 0.90, ancho: 1.08,
    pelo: "#543622",
    torso: "#2f5d50", chaleco: "#d49b35", manga: "#2f5d50", mangaOsc: "#204238",
    pantalon: "#4b3828", pantalonOsc: "#34261b", cinto: "#2c1e16",
    cuelloBlanco: true, boina: "#8c2b3c",
}), accionesBaseFig([
    {nombre: "Reverencia", dur: 2000, pose: (tl, d) => {
        const p = fase(tl, d), a = 0.5 - 0.5 * C(p), inc = 34 * a;
        return {cuerpo: {rotacion: inc, y: 4 * a},
            muslo_del: {rotacion: -inc}, muslo_tras: {rotacion: -inc},
            cabeza: {rotacion: 12 * a},
            brazo_del: {rotacion: -48 * a}, antebrazo_del: {rotacion: -40 * a}};
    }},
    {nombre: "Tejer", dur: 1100, pose: (tl, d) => {
        const p = fase(tl, d);
        return {cuerpo: {rotacion: 5}, cabeza: {rotacion: 6 - 4 * S(p)},
            brazo_del: {rotacion: -58 - 18 * S(p)}, antebrazo_del: {rotacion: -58 + 18 * C(p)},
            brazo_tras: {rotacion: -48 + 18 * S(p)}, antebrazo_tras: {rotacion: -44 - 18 * C(p)}};
    }},
]), NEUTRO_FIG);

// 5. MINISTRO SABIO
export const assetMinistro = () => conAcciones("Ministro sabio", figuraCuento({
    alto: 0.96, ancho: 0.98,
    pelo: "#dad5cb", barbaLarga: "#e6e1d6", lentes: true,
    torso: "#283a5e", manga: "#283a5e", mangaOsc: "#1b2842",
    tunica: "#283a5e", cadena: true, cuelloBlanco: true, gorroSabio: "#6e2234",
}), accionesBaseFig([
    {nombre: "Asombro", dur: 1800, pose: (tl, d) => {
        const p = fase(tl, d), a = lim(tl / 350);
        return {cuerpo: {rotacion: -5 * a, y: -1 * S(p)}, cabeza: {rotacion: -6 * a + 3 * S(2 * p)},
            brazo_del: {rotacion: -72 * a}, antebrazo_del: {rotacion: -95 * a},
            brazo_tras: {rotacion: -45 * a}, antebrazo_tras: {rotacion: -85 * a}};
    }},
    {nombre: "Aplaudir", dur: 900, pose: (tl, d) => {
        const p = fase(tl, d);
        return {cuerpo: {rotacion: 3}, cabeza: {rotacion: 5 + 5 * S(p)},
            brazo_del: {rotacion: -48 + 14 * S(2 * p)}, antebrazo_del: {rotacion: -68 + 16 * S(2 * p)},
            brazo_tras: {rotacion: -44 - 14 * S(2 * p)}, antebrazo_tras: {rotacion: -64 - 16 * S(2 * p)}};
    }},
]), NEUTRO_FIG);

// 6. CHAMBELAN (sosteniendo la cola invisible)
export const assetChambelan = () => conAcciones("Chambelan", figuraCuento({
    alto: 0.98, ancho: 0.92,
    pelo: "#eee9df", peluca: true,
    torso: "#2c5472", chaleco: "#e6d6a8", manga: "#2c5472", mangaOsc: "#1e3c54",
    pantalon: "#e6d6a8", pantalonOsc: "#c7b687", faldon: "#2c5472", cuelloBlanco: true,
}), accionesBaseFig([
    {nombre: "SostenerCola", dur: 1100, pose: (tl, d) => {
        const p = fase(tl, d), inc = 14;
        return {
            muslo_del: {rotacion: -inc - 18 * S(p)}, espinilla_del: {rotacion: 22 * max0(S(p))},
            muslo_tras: {rotacion: -inc + 18 * S(p)}, espinilla_tras: {rotacion: 22 * max0(-S(p))},
            cuerpo: {rotacion: inc, y: -2 * Math.abs(C(p))},
            cabeza: {rotacion: -8 + 2 * S(p)},
            brazo_del: {rotacion: -62 + 4 * S(p)}, antebrazo_del: {rotacion: -22},
            brazo_tras: {rotacion: -56 - 4 * S(p)}, antebrazo_tras: {rotacion: -20},
        };
    }},
]), NEUTRO_FIG);

// 7. DAMA DE LA CORTE
export const assetDamaCorte = () => conAcciones("Dama de la corte", figuraCuento({
    alto: 0.95, ancho: 0.94,
    pelo: "#efe9dc", peinadoAlto: true,
    torso: "#8e3452", manga: "#8e3452", mangaOsc: "#6a223a",
    tunica: "#9f3e5e", cuelloBlanco: true, cinto: "#e8b93c",
}), accionesBaseFig([
    {nombre: "Aplaudir", dur: 900, pose: (tl, d) => {
        const p = fase(tl, d);
        return {cabeza: {rotacion: 4 * S(p)},
            brazo_del: {rotacion: -52 + 12 * S(2 * p)}, antebrazo_del: {rotacion: -68 + 14 * S(2 * p)},
            brazo_tras: {rotacion: -46 - 12 * S(2 * p)}, antebrazo_tras: {rotacion: -62 - 14 * S(2 * p)}};
    }},
]), NEUTRO_FIG);

// 8. PUEBLO (espectadores de calle)
export const assetPueblo1 = () => conAcciones("Pueblo 1", figuraCuento({
    alto: 0.96, ancho: 0.96,
    pelo: "#5a3c28", gorroPueblo: "#b86b35",
    torso: "#5c7a4e", manga: "#5c7a4e", mangaOsc: "#415936",
    pantalon: "#4c3c2e", pantalonOsc: "#35291f", cinto: "#2c1e16",
}), accionesBaseFig([
    {nombre: "Aplaudir", dur: 850, pose: (tl, d) => {
        const p = fase(tl, d);
        return {cuerpo: {y: -2 * Math.abs(S(p))}, cabeza: {rotacion: -4 + 3 * S(p)},
            brazo_del: {rotacion: -65 + 14 * S(2 * p)}, antebrazo_del: {rotacion: -72 + 16 * S(2 * p)},
            brazo_tras: {rotacion: -58 - 14 * S(2 * p)}, antebrazo_tras: {rotacion: -66 - 16 * S(2 * p)}};
    }},
]), NEUTRO_FIG);

export const assetPueblo2 = () => conAcciones("Pueblo 2", figuraCuento({
    alto: 0.92, ancho: 0.94,
    pelo: "#7a4428", peloAtras: true,
    torso: "#c47d38", manga: "#c47d38", mangaOsc: "#965c24",
    tunica: "#42667a", cuelloBlanco: true, cinto: "#f2e6cf",
}), accionesBaseFig([
    {nombre: "Aplaudir", dur: 920, pose: (tl, d) => {
        const p = fase(tl, d);
        return {cuerpo: {y: -2 * Math.abs(C(p))}, cabeza: {rotacion: -3 - 3 * S(p)},
            brazo_del: {rotacion: -62 - 14 * S(2 * p)}, antebrazo_del: {rotacion: -70 - 16 * S(2 * p)},
            brazo_tras: {rotacion: -56 + 14 * S(2 * p)}, antebrazo_tras: {rotacion: -64 + 16 * S(2 * p)}};
    }},
]), NEUTRO_FIG);

// 9. PADRE CON NINO EN HOMBROS (cumple estrictamente la Regla 42!)
// Orden de capas de atras hacia adelante:
//   1. Padre: piernas + tronco (SIN cabeza ni manos)
//   2. Nino: torso, cabeza y brazo que senala
//   3. Nino: dos piernas abiertas a los lados del cuello del padre
//   4. Padre: cabeza completa (visible entre las piernas del nino)
//   5. Padre: manos al frente sujetando las piernas del nino
const NEUTRO_PADRE_NINO = {
    grupo_pn: {y: 0},
    cabeza_padre: {rotacion: 0},
    torso_nino: {rotacion: 0},
    brazo_nino_senala: {rotacion: 0},
};

function partesPadreYNino() {
    const pielP = "#e8b590", pielN = "#f5caa8";
    return [{
        nombre: "grupo_pn", pivote: [0, 0],
        partes: [
            // 1. Piernas y tronco del padre (de frente/tres cuartos, sin cabeza ni manos)
            {nombre: "padre_pierna_i", color: "#4a3b30", borde: T0, poligono: capsula(-12, -104, -14, -8, 10, 7.5)},
            {nombre: "padre_pierna_d", color: "#3d3027", borde: T0, poligono: capsula(12, -104, 14, -8, 10, 7.5)},
            {nombre: "padre_zap_i", en: [-16, -4], elipse: [11, 5.5], color: "#261c16", borde: T0},
            {nombre: "padre_zap_d", en: [16, -4], elipse: [11, 5.5], color: "#261c16", borde: T0},
            {nombre: "padre_torso", color: "#586e54", borde: T0,
                poligono: [[-20, -184], [20, -184], [28, -172], [25, -102], [-25, -102], [-28, -172]]},
            rect("padre_cinto", -25, -116, 25, -107, "#36261b"),
            {nombre: "padre_brazo_i", color: "#485c45", borde: T0, poligono: capsula(-24, -174, -24, -144, 7.5, 6.5)},
            {nombre: "padre_brazo_d", color: "#485c45", borde: T0, poligono: capsula(24, -174, 24, -144, 7.5, 6.5)},

            // 2. Torso, cabeza y brazos del nino (arriba, detras de la cabeza del padre)
            {nombre: "torso_nino", pivote: [0, -210], partes: [
                {nombre: "nino_cuerpo", color: "#d97a38", borde: T0,
                    poligono: [[-11, -264], [11, -264], [17, -254], [16, -212], [-16, -212], [-17, -254]]},
                {nombre: "nino_cuello", color: "#dfb08c", borde: T0, poligono: [[-4, -270], [4, -270], [4, -262], [-4, -262]]},
                {nombre: "nino_cabeza", en: [0, -284], elipse: [15, 16], color: pielN, borde: T0},
                {nombre: "nino_pelo", color: "#6a3e24", borde: T0,
                    poligono: [[-15, -286], [-12, -301], [2, -303], [15, -296], [16, -285], [6, -292], [-6, -290]]},
                {nombre: "nino_ojo1", en: [4, -286], elipse: [2.1, 2.5], color: "#1c1410", borde: T0},
                {nombre: "nino_ojo2", en: [11, -286], elipse: [2.0, 2.4], color: "#1c1410", borde: T0},
                {nombre: "nino_boca", en: [8, -276], elipse: [3.2, 2.2], color: "#9c3a38", borde: T0},
                // Brazo izquierdo del nino apoyado
                {nombre: "nino_brazo_i", color: "#c2692c", borde: T0, poligono: capsula(-14, -256, -20, -226, 5.2, 4.4)},
                // Brazo derecho que senala hacia el emperador (+x)
                {nombre: "brazo_nino_senala", pivote: [14, -256], partes: [
                    {nombre: "nino_brazo_d", color: "#d97a38", borde: T0, poligono: capsula(14, -256, 44, -256, 5.4, 4.4)},
                    // Puno cerrado con pulgar arriba + dedo indice senalando (lecciones sec. 3)
                    {nombre: "nino_puno", en: [46, -255], elipse: [5.5, 5.2], color: pielN, borde: T0},
                    {nombre: "nino_pulgar", color: pielN, borde: T0, poligono: [[43, -260], [49, -265], [52, -262], [47, -258]]},
                    {nombre: "nino_indice", color: pielN, borde: T0, poligono: [[48, -259], [60, -259], [60, -255], [48, -255]]},
                ]},
            ]},

            // 3. Piernas del nino abiertas a los dos costados del cuello del padre (sobre el pecho del padre)
            {nombre: "nino_pierna_i", color: "#3d5e7a", borde: T0, poligono: capsula(-18, -214, -23, -156, 6.5, 5.5)},
            {nombre: "nino_pierna_d", color: "#3d5e7a", borde: T0, poligono: capsula(18, -214, 23, -156, 6.5, 5.5)},
            {nombre: "nino_zap_i", en: [-24, -152], elipse: [7, 4.5], color: "#5e3522", borde: T0},
            {nombre: "nino_zap_d", en: [24, -152], elipse: [7, 4.5], color: "#5e3522", borde: T0},

            // 4. Cabeza del padre (DELANTE de las piernas del nino, completamente visible en el centro)
            {nombre: "cabeza_padre", pivote: [0, -186], partes: [
                {nombre: "padre_cuello", color: "#cf9d78", borde: T0, poligono: [[-6, -192], [6, -192], [6, -182], [-6, -182]]},
                {nombre: "padre_craneo", en: [0, -206], elipse: [15.5, 17], color: pielP, borde: T0},
                {nombre: "padre_pelo", color: "#4e3322", borde: T0,
                    poligono: [[-15, -208], [-12, -223], [0, -225], [13, -222], [15, -208], [6, -216], [-6, -216]]},
                {nombre: "padre_ojo_i", en: [-5, -208], elipse: [2.1, 2.4], color: "#1d1512", borde: T0},
                {nombre: "padre_ojo_d", en: [6, -208], elipse: [2.1, 2.4], color: "#1d1512", borde: T0},
                {nombre: "padre_bigote", color: "#4e3322", borde: T0, poligono: [[-8, -199], [8, -199], [6, -195], [-6, -195]]},
                {nombre: "padre_boca", color: "#8c3a36", borde: T0, poligono: [[-4, -195], [4, -195], [4, -193], [-4, -193]]},
            ]},

            // 5. Manos del padre (AL FRENTE de todo, sujetando las piernas del nino)
            {nombre: "padre_mano_i", en: [-22, -162], elipse: [6.5, 5.5], color: pielP, borde: T0},
            {nombre: "padre_mano_d", en: [22, -162], elipse: [6.5, 5.5], color: pielP, borde: T0},
        ],
    }];
}

export const assetPadreYNino = () => conAcciones("Padre y nino", partesPadreYNino(), [
    {nombre: "Quieto", dur: 2000, pose: (tl, d) => {
        const p = fase(tl, d);
        return {grupo_pn: {y: -1 * S(p)}, cabeza_padre: {rotacion: 2 * S(p)}, torso_nino: {rotacion: -2 * S(p)}, brazo_nino_senala: {rotacion: 18}};
    }},
    {nombre: "Senalar", dur: 1600, pose: (tl, d) => {
        const p = fase(tl, d);
        return {grupo_pn: {y: -1.5 * S(p)}, cabeza_padre: {rotacion: -5 + 3 * S(p)},
            torso_nino: {rotacion: 4 + 3 * S(p)}, brazo_nino_senala: {rotacion: -12 + 8 * S(2 * p)}};
    }},
], NEUTRO_PADRE_NINO);

// ------------------------------------------------------------------ 10. UTILERIA PROTAGONISTA: TELAR VACIO (regla 7)
export function assetTelarVacio() {
    const mad = "#7d4f2d", madOsc = "#5a361d", madCla = "#9e6b42";
    return {
        tipo: "asset",
        nombre: "Telar vacio",
        duracion: 2000,
        partes: [{
            nombre: "telar",
            partes: [
                // Sombra en el piso
                {nombre: "telar_sombra", en: [0, 0], elipse: [135, 14], color: "rgba(18,12,8,0.32)", borde: T0},
                // Patas y bastidor trasero
                rect("pata_ti", -104, -228, -90, 0, madOsc),
                rect("pata_td", 90, -228, 104, 0, madOsc),
                rect("travesano_sup_t", -108, -222, 108, -206, madOsc),
                rect("travesano_inf_t", -96, -42, 96, -30, madOsc),
                // Rodillo de urdimbre (vacio, sin hilos!)
                rect("rodillo_sup", -92, -172, 92, -158, madCla),
                rect("rodillo_inf", -92, -88, 92, -74, madCla),
                // Marcos de lizos colgados en el centro (sin hilos entre ellos)
                rect("lizo_1_arriba", -78, -148, 78, -142, "#b58558"),
                rect("lizo_1_abajo", -78, -110, 78, -104, "#b58558"),
                rect("lizo_cuerda_i", -66, -206, -63, -148, "#d4c29a"),
                rect("lizo_cuerda_d", 63, -206, 66, -148, "#d4c29a"),
                // Pedales abajo
                rect("pedal_1", -34, -26, -14, -8, madCla),
                rect("pedal_2", 14, -26, 34, -8, madCla),
                // Bastidor delantero con remates redondeados
                rect("pata_di", -118, -242, -102, 0, mad),
                rect("pata_dd", 102, -242, 118, 0, mad),
                {nombre: "remate_i", en: [-110, -246], circulo: {r: 10, lados: 12}, color: madCla, borde: T0},
                {nombre: "remate_d", en: [110, -246], circulo: {r: 10, lados: 12}, color: madCla, borde: T0},
                rect("viga_sup", -124, -238, 124, -222, madCla),
                rect("barra_pecho", -116, -124, 116, -112, mad),
                // Clavijas de madera (detalle)
                ...[-110, 110].flatMap((x, i) => [
                    {nombre: `clavo_a${i}`, en: [x, -230], circulo: {r: 3.2, lados: 8}, color: "#3d2414", borde: T0},
                    {nombre: `clavo_b${i}`, en: [x, -118], circulo: {r: 3.2, lados: 8}, color: "#3d2414", borde: T0},
                ]),
            ],
        }],
    };
}

// ------------------------------------------------------------------ 11. UTILERIA: ESPEJO REAL DE PIE
export function assetEspejoReal() {
    return {
        tipo: "asset",
        nombre: "Espejo real",
        duracion: 2000,
        partes: [{
            nombre: "espejo",
            partes: [
                {nombre: "esp_sombra", en: [0, 0], elipse: [68, 10], color: "rgba(20,14,10,0.28)", borde: T0},
                // Patas y base dorada
                {nombre: "esp_pie_i", color: "#b88422", borde: T0, poligono: [[-54, 0], [-36, 0], [-28, -26], [-40, -26]]},
                {nombre: "esp_pie_d", color: "#b88422", borde: T0, poligono: [[36, 0], [54, 0], [40, -26], [28, -26]]},
                rect("esp_base", -46, -30, 46, -18, "#d9a226"),
                // Marco ovalado barroco dorado
                {nombre: "esp_marco", en: [0, -158], elipse: [56, 128], color: "#e0ad34", borde: T0},
                {nombre: "esp_marco_int", en: [0, -158], elipse: [46, 116], color: "#b88422", borde: T0},
                // Vidrio con reflejo diagonal suave
                {nombre: "esp_vidrio", en: [0, -158], elipse: [42, 112], borde: T0,
                    degradado: lineal([-40, -110], [40, 110], [[0, "#e6f2f8"], [0.45, "#c2dbe8"], [1, "#9bbcd0"]])},
                {nombre: "esp_brillo1", color: "rgba(255,255,255,0.45)", borde: T0,
                    poligono: [[-26, -214], [-8, -224], [18, -140], [2, -130]]},
                {nombre: "esp_brillo2", color: "rgba(255,255,255,0.32)", borde: T0,
                    poligono: [[-22, -142], [-14, -148], [6, -86], [-2, -80]]},
                // Corona decorativa en la cima del marco
                {nombre: "esp_adorno", en: [0, -292], elipse: [18, 12], color: "#f2c94c", borde: T0},
            ],
        }],
    };
}
