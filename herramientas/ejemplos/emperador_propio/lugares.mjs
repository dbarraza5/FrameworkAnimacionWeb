// 5 escenarios 100% propios en papel recortado de libro de cuentos.
// Coordenadas locales del fondo (colocado en [L, SUELO=1000]):
//   x: -500..+500 (cuadro visible: -360..+360)
//   y: -1100 (arriba) .. 0 (linea del piso / SUELO) .. +360 (primer plano / abajo)
import {T0, rect, trazo, lineal, radial, r2, C, S, PI, pts2} from "../comun/papel.mjs";

const assetFondo = (nombre, partes) => ({
    tipo: "asset",
    nombre,
    duracion: 2000,
    partes: [{nombre: "fondo_raiz", partes}],
});

// Arco de ventana reutilizable
function ventanaArco(id, cx, yBase, w, h, colorVidrio, colorMarco = "#d9a226") {
    const hw = w / 2, r = hw, yRectTop = yBase - h + r;
    const arcoPts = [];
    for (let i = 0; i <= 12; i++) {
        const a = PI + (PI * i) / 12;
        arcoPts.push([r2(cx + r * C(a)), r2(yRectTop + r * S(a))]);
    }
    const marcoPts = [...arcoPts, [cx + hw, yBase], [cx - hw, yBase]];
    const iw = hw - 8, ir = iw;
    const vidPts = [];
    for (let i = 0; i <= 12; i++) {
        const a = PI + (PI * i) / 12;
        vidPts.push([r2(cx + ir * C(a)), r2(yRectTop + ir * S(a))]);
    }
    vidPts.push([cx + iw, yBase - 8], [cx - iw, yBase - 8]);
    return {
        nombre: id,
        partes: [
            {nombre: `${id}_marco`, color: colorMarco, borde: T0, poligono: marcoPts},
            {nombre: `${id}_vidrio`, color: colorVidrio, borde: T0, poligono: vidPts},
            rect(`${id}_barra_v`, cx - 3, yRectTop - ir, cx + 3, yBase - 8, colorMarco),
            rect(`${id}_barra_h1`, cx - iw, yRectTop + 10, cx + iw, yRectTop + 16, colorMarco),
            rect(`${id}_barra_h2`, cx - iw, yBase - (yBase - yRectTop) * 0.45, cx + iw, yBase - (yBase - yRectTop) * 0.45 + 6, colorMarco),
            rect(`${id}_repisa`, cx - hw - 10, yBase - 4, cx + hw + 10, yBase + 10, "#b88422"),
        ],
    };
}

// ------------------------------------------------------------------ 1. EL ROPERO REAL
export function fondoRopero() {
    const prendas = [
        {x: -245, c: "#b82a3e"}, {x: -205, c: "#34598c"}, {x: -165, c: "#2f6b54"},
        {x: -125, c: "#c98b2c"}, {x: -85, c: "#6b3872"}, {x: -45, c: "#9c2838"},
    ];
    return assetFondo("Fondo: ropero", [
        // Pared crema real con degradado calido
        {nombre: "rop_pared", rect: [-500, -1100, 500, 10], borde: T0,
            degradado: lineal([0, -1100], [0, 10], [[0, "#f2e4c9"], [0.65, "#e8d2ae"], [1, "#d9be92"]])},
        // Franjas de papel tapiz suave
        ...[-420, -300, -180, -60, 60, 180, 300, 420].map((x, i) =>
            rect(`rop_franja_${i}`, x - 22, -1080, x + 22, -40, "rgba(255,248,232,0.22)")),
        // Cornisa superior y zocalo
        rect("rop_cornisa", -500, -1020, 500, -985, "#c99636"),
        rect("rop_zocalo", -500, -56, 500, 6, "#8c5c32"),
        rect("rop_zocalo_oro", -500, -60, 500, -54, "#d9a226"),
        // Piso de parquet calido
        {nombre: "rop_piso", rect: [-500, 0, 500, 360], borde: T0,
            degradado: lineal([0, 0], [0, 360], [[0, "#8f5c34"], [0.5, "#784926"], [1, "#5e361a"]])},
        // Alfombra carmesi real con borde dorado
        {nombre: "rop_alfombra", color: "#962034", borde: T0,
            poligono: [[-340, 18], [340, 18], [410, 230], [-410, 230]]},
        {nombre: "rop_alfombra_oro", color: "#dfb144", borde: T0,
            poligono: [[-318, 30], [318, 30], [380, 214], [-380, 214]]},
        {nombre: "rop_alfombra_int", color: "#a8283e", borde: T0,
            poligono: [[-304, 42], [304, 42], [362, 200], [-362, 200]]},

        // Ventana alta a la derecha con luz matinal
        ventanaArco("rop_ventana", 220, -340, 180, 440, "#a8d2eb", "#d9a226"),
        // Haz de luz suave desde la ventana
        {nombre: "rop_luz", color: "rgba(255,246,210,0.14)", borde: T0,
            poligono: [[140, -760], [300, -760], [180, 140], [-120, 140]]},
        // Cortinas de terciopelo a los lados de la ventana
        {nombre: "rop_cortina_i", color: "#7d1c2e", borde: T0,
            poligono: [[110, -820], [162, -820], [148, -260], [104, -240]]},
        {nombre: "rop_cortina_d", color: "#7d1c2e", borde: T0,
            poligono: [[278, -820], [332, -820], [338, -240], [292, -260]]},
        rect("rop_barra_cortina", 96, -830, 346, -816, "#e0ad34"),

        // Enorme ropero real abierto a la izquierda (apoyado en y = 0)
        rect("arm_cuerpo", -330, -680, -10, 0, "#5e361c"),
        rect("arm_interior", -312, -656, -28, -20, "#3b2112"),
        rect("arm_barra", -306, -604, -34, -594, "#d9a226"),
        // Cornisa tallada del ropero
        {nombre: "arm_corona", color: "#754424", borde: T0,
            poligono: [[-348, -680], [8, -680], [-12, -716], [-328, -716]]},
        // Trajes colgados dentro del ropero
        ...prendas.flatMap((pr, i) => [
            trazo(`percha_${i}`, [[pr.x - 12, -584], [pr.x, -598], [pr.x + 12, -584]], 2.6, "#e0ad34"),
            {nombre: `traje_${i}`, color: pr.c, borde: T0,
                poligono: [[pr.x - 16, -584], [pr.x + 16, -584], [pr.x + 20, -350], [pr.x - 20, -350]]},
            rect(`traje_oro_${i}`, pr.x - 3, -580, pr.x + 3, -354, "rgba(242,201,76,0.65)"),
        ]),
        // Estante inferior con cajas de sombreros dentro del ropero
        rect("arm_estante", -312, -160, -28, -146, "#6e4022"),
        rect("caja_somb1", -286, -214, -204, -160, "#c85a68"),
        rect("caja_somb1_t", -292, -224, -198, -210, "#e6c678"),
        rect("caja_somb2", -180, -206, -104, -160, "#467696"),
        rect("caja_somb2_t", -186, -216, -98, -202, "#e6c678"),

        // Soporte con peluca empolvada a la derecha (apoyado en y = 0)
        rect("sop_base", 242, -14, 306, 0, "#6e4022"),
        rect("sop_palo", 268, -210, 280, -14, "#8c542e"),
        {nombre: "sop_peluca", en: [274, -224], elipse: [24, 22], color: "#f2ece0", borde: T0},
        {nombre: "sop_peluca_r1", en: [254, -214], elipse: [9, 14], color: "#e4ddd0", borde: T0},
        {nombre: "sop_peluca_r2", en: [294, -214], elipse: [9, 14], color: "#e4ddd0", borde: T0},

        // Banqueta tapizada (apoyada en y = 0)
        rect("banq_p1", 62, -54, 74, 0, "#6e4022"),
        rect("banq_p2", 162, -54, 174, 0, "#6e4022"),
        rect("banq_cojin", 54, -84, 182, -52, "#a82436"),
        rect("banq_oro", 54, -56, 182, -48, "#e0ad34"),
    ]);
}

// ------------------------------------------------------------------ 2. EL SALON DEL TRONO
export function fondoTrono() {
    const losas = [];
    for (let i = -5; i <= 5; i++) {
        losas.push({
            nombre: `losa_${i + 5}`,
            color: i % 2 === 0 ? "#ebe0cb" : "#cbb898",
            borde: T0,
            poligono: [[i * 95, 0], [(i + 1) * 95, 0], [(i + 1) * 125, 340], [i * 125, 340]],
        });
    }
    return assetFondo("Fondo: trono", [
        // Pared majestuosa en tono piedra calida y columnas
        {nombre: "tro_pared", rect: [-500, -1100, 500, 10], borde: T0,
            degradado: lineal([0, -1100], [0, 10], [[0, "#d8c4a4"], [0.6, "#c9b08c"], [1, "#b4966e"]])},
        // Ventanales altos de vitral a ambos lados
        ventanaArco("tro_vent_i", -235, -320, 150, 480, "#9ec8e6", "#c9921e"),
        ventanaArco("tro_vent_d", 235, -320, 150, 480, "#9ec8e6", "#c9921e"),
        // Columnas marmol
        ...[-340, -125, 125, 340].flatMap((x, i) => [
            rect(`col_fuste_${i}`, x - 20, -960, x + 20, 0, "#e6d8be"),
            rect(`col_sombra_${i}`, x + 8, -960, x + 20, 0, "#cbb99a"),
            rect(`col_cap_${i}`, x - 28, -984, x + 28, -956, "#d9a226"),
            rect(`col_base_${i}`, x - 26, -24, x + 26, 0, "#c9b492"),
        ]),
        // Piso de marmol a cuadros
        ...losas,
        // Alfombra real hacia el trono
        {nombre: "tro_alfombra", color: "#9c1e32", borde: T0,
            poligono: [[-120, 0], [120, 0], [210, 340], [-210, 340]]},
        {nombre: "tro_alfombra_bi", color: "#e8b93c", borde: T0,
            poligono: [[-110, 0], [-98, 0], [-182, 340], [-196, 340]]},
        {nombre: "tro_alfombra_bd", color: "#e8b93c", borde: T0,
            poligono: [[98, 0], [110, 0], [196, 340], [182, 340]]},

        // Dosel de terciopelo real sobre el trono
        {nombre: "dosel_tela", color: "#781426", borde: T0,
            poligono: [[-110, -820], [110, -820], [118, -60], [-118, -60]]},
        {nombre: "dosel_corona", color: "#e0ad34", borde: T0,
            poligono: [[-128, -820], [128, -820], [108, -864], [-108, -864]]},
        // Gradas del trono (apoyadas en y = 0)
        rect("grada_1", -154, -26, 154, 0, "#8a1b2d"),
        rect("grada_1_oro", -154, -28, 154, -23, "#e8b93c"),
        rect("grada_2", -124, -52, 124, -26, "#9c1e32"),
        rect("grada_2_oro", -124, -54, 124, -49, "#e8b93c"),
        // Trono dorado tallado
        rect("trono_resp", -64, -330, 64, -108, "#b82438"),
        rect("trono_marco_i", -74, -342, -60, -52, "#e0ad34"),
        rect("trono_marco_d", 60, -342, 74, -52, "#e0ad34"),
        {nombre: "trono_cima", color: "#e8b93c", borde: T0,
            poligono: [[-74, -340], [0, -390], [74, -340]]},
        rect("trono_asiento", -70, -112, 70, -82, "#c82c42"),
        rect("trono_brazo_i", -84, -158, -58, -106, "#d9a226"),
        rect("trono_brazo_d", 58, -158, 84, -106, "#d9a226"),

        // Candelabros dorados a los costados (apoyados en y = 0)
        ...[-190, 190].flatMap((cx, i) => [
            rect(`cand_base_${i}`, cx - 22, -16, cx + 22, 0, "#c9921e"),
            rect(`cand_palo_${i}`, cx - 5, -240, cx + 5, -16, "#e0ad34"),
            rect(`cand_brazos_${i}`, cx - 32, -246, cx + 32, -236, "#e0ad34"),
            rect(`cand_v1_${i}`, cx - 30, -278, cx - 22, -246, "#faf3e0"),
            rect(`cand_v2_${i}`, cx - 4, -286, cx + 4, -246, "#faf3e0"),
            rect(`cand_v3_${i}`, cx + 22, -278, cx + 30, -246, "#faf3e0"),
            {nombre: `cand_luz_${i}`, en: [cx, -288], circulo: {r: 52, lados: 16}, borde: T0,
                degradado: radial([0, 0], 52, [[0, "rgba(255,228,132,0.55)"], [0.5, "rgba(255,198,84,0.18)"], [1, "rgba(255,180,60,0)"]])},
        ]),

        // Naranjo en maceta real a la derecha (apoyado en y = 0)
        {nombre: "maceta", color: "#b56038", borde: T0, poligono: [[274, -64], [326, -64], [316, 0], [284, 0]]},
        rect("tronco_nar", 294, -148, 306, -64, "#5c3920"),
        {nombre: "copa_nar", en: [300, -184], elipse: [46, 48], color: "#3d6e42", borde: T0},
        {nombre: "nar1", en: [284, -192], circulo: {r: 6, lados: 8}, color: "#eb8a2a", borde: T0},
        {nombre: "nar2", en: [314, -176], circulo: {r: 6, lados: 8}, color: "#eb8a2a", borde: T0},
        {nombre: "nar3", en: [298, -162], circulo: {r: 5.5, lados: 8}, color: "#eb8a2a", borde: T0},
    ]);
}

// ------------------------------------------------------------------ 3. EL TALLER DE NOCHE
export function fondoTaller() {
    return assetFondo("Fondo: taller", [
        // Pared de piedra y madera nocturna calida
        {nombre: "tal_pared", rect: [-500, -1100, 500, 10], borde: T0,
            degradado: lineal([0, -1100], [0, 10], [[0, "#242230"], [0.55, "#342d3b"], [1, "#42363e"]])},
        // Vigas de madera oscuras
        rect("viga_techo", -500, -960, 500, -920, "#3a2418"),
        rect("viga_i", -340, -940, -304, 0, "#3a2418"),
        rect("viga_d", 304, -940, 340, 0, "#3a2418"),
        // Piso de tablones de madera
        {nombre: "tal_piso", rect: [-500, 0, 500, 360], borde: T0,
            degradado: lineal([0, 0], [0, 360], [[0, "#543522"], [0.6, "#3e2618"], [1, "#2a1910"]])},
        ...[40, 110, 190, 280].map((y, i) => rect(`tal_tabla_${i}`, -500, y, 500, y + 3, "rgba(20,10,6,0.35)")),

        // Ventana de noche con luna creciente y estrellas (regla 22: noche oscura!)
        ventanaArco("tal_ventana", -160, -400, 160, 280, "#152038", "#4d3220"),
        {nombre: "tal_luna", en: [-182, -578], circulo: {r: 18, lados: 16}, color: "#f6e7b8", borde: T0},
        {nombre: "tal_luna_rec", en: [-174, -582], circulo: {r: 16, lados: 16}, color: "#152038", borde: T0},
        ...[[-124, -600], [-140, -540], [-196, -530], [-116, -510]].map(([x, y], i) =>
            ({nombre: `tal_est_${i}`, en: [x, y], circulo: {r: 2.2, lados: 6}, color: "#f7eed2", borde: T0})),

        // Estante de madera con carretes y tijeras
        rect("estante_mad", 60, -540, 290, -522, "#6b4226"),
        ...[84, 120, 156, 192].map((x, i) =>
            rect(`carrete_${i}`, x, -576, x + 22, -540, ["#c9424e", "#e8b93c", "#42789c", "#6c4882"][i])),
        // Rollos de seda fina y sacos de oro escondidos atras a la derecha (apoyados en y = 0!)
        {nombre: "saco_1", en: [204, -46], elipse: [44, 48], color: "#b89658", borde: T0},
        {nombre: "saco_1_boca", color: "#9c7b42", borde: T0, poligono: [[188, -88], [220, -88], [228, -106], [180, -106]]},
        rect("saco_1_lazo", 184, -92, 224, -84, "#8c2432"),
        {nombre: "saco_2", en: [262, -38], elipse: [38, 40], color: "#c9a562", borde: T0},
        {nombre: "saco_2_boca", color: "#a88648", borde: T0, poligono: [[248, -74], [276, -74], [282, -90], [242, -90]]},
        // Brillo de monedas asomando de un saco
        ...[252, 260, 268].map((x, i) => ({nombre: `moneda_${i}`, en: [x, -76], circulo: {r: 4, lados: 8}, color: "#f6d55c", borde: T0})),
        // Rollos de seda robados
        rect("seda_1", 110, -28, 178, 0, "#b82a42"),
        rect("seda_2", 122, -54, 186, -28, "#3e6b8f"),

        // Mesa de trabajo con velas encendidas a la izquierda (apoyada en y = 0)
        rect("mesa_p1", -300, -110, -284, 0, "#5c361e"),
        rect("mesa_p2", -174, -110, -158, 0, "#5c361e"),
        rect("mesa_tapa", -312, -126, -146, -108, "#7d4c2b"),
        // Velas sobre la mesa (apoyadas en y = -126)
        rect("vela_1", -258, -186, -242, -126, "#f7eed6"),
        rect("vela_2", -232, -168, -218, -126, "#f7eed6"),
        {nombre: "llama_1", en: [-250, -196], elipse: [5, 11], color: "#ffd966", borde: T0},
        {nombre: "llama_2", en: [-225, -177], elipse: [4.5, 9], color: "#ffd966", borde: T0},
        // Halo de luz calida de las velas (degradado radial con centro [0,0], regla 28)
        {nombre: "vela_halo", en: [-240, -186], circulo: {r: 185, lados: 24}, borde: T0,
            degradado: radial([0, 0], 185, [[0, "rgba(255,212,110,0.42)"], [0.45, "rgba(255,176,72,0.16)"], [1, "rgba(255,150,40,0)"]])},
    ]);
}

// ------------------------------------------------------------------ 4. LA CALLE DEL DESFILE
export function fondoCalle() {
    const casa = (id, x, w, h, colorPared, colorTecho) => ({
        nombre: id,
        partes: [
            rect(`${id}_pared`, x, -h - 90, x + w, -90, colorPared),
            // Techo a dos aguas
            {nombre: `${id}_techo`, color: colorTecho, borde: T0,
                poligono: [[x - 12, -h - 90], [x + w / 2, -h - 178], [x + w + 12, -h - 90]]},
            // Entramado de madera (half-timbered)
            rect(`${id}_v1`, x, -h - 90, x + w, -h - 82, "#5c3d28"),
            rect(`${id}_v2`, x, -h * 0.55 - 90, x + w, -h * 0.55 - 82, "#5c3d28"),
            // Ventanas con postigos y macetero
            ...[0.28, 0.72].flatMap((f, k) => {
                const vx = x + w * f;
                return [
                    rect(`${id}_ven_${k}`, vx - 18, -h * 0.78 - 90, vx + 18, -h * 0.78 - 34, "#384c66"),
                    rect(`${id}_pos_i_${k}`, vx - 28, -h * 0.78 - 90, vx - 18, -h * 0.78 - 34, colorTecho),
                    rect(`${id}_pos_d_${k}`, vx + 18, -h * 0.78 - 90, vx + 28, -h * 0.78 - 34, colorTecho),
                    rect(`${id}_mac_${k}`, vx - 20, -h * 0.78 - 34, vx + 20, -h * 0.78 - 22, "#7d4b2a"),
                    {nombre: `${id}_flor_${k}`, en: [vx, -h * 0.78 - 36], elipse: [16, 6], color: "#d6485a", borde: T0},
                ];
            }),
            // Puerta en planta baja
            rect(`${id}_puerta`, x + w * 0.38, -210, x + w * 0.62, -90, "#633d24"),
        ],
    });

    // Banderines festivos cruzando la calle
    const banderines = [];
    const coloresB = ["#c82c42", "#e8b93c", "#346a9c", "#3e8058", "#d97834"];
    for (let i = 0; i < 11; i++) {
        const bx = -330 + i * 64, sag = 38 * S((i / 10) * PI);
        const by = -680 + sag;
        banderines.push({
            nombre: `band_${i}`, color: coloresB[i % coloresB.length], borde: T0,
            poligono: [[bx - 22, by], [bx + 22, by + 2], [bx, by + 44]],
        });
    }

    return assetFondo("Fondo: calle", [
        // Cielo luminoso de manana de cuento
        {nombre: "cal_cielo", rect: [-500, -1100, 500, -90], borde: T0,
            degradado: lineal([0, -1100], [0, -90], [[0, "#6fa8d8"], [0.55, "#a6d2ec"], [1, "#e8f2ec"]])},
        // Nubes suaves
        {nombre: "nube_1", en: [-210, -880], elipse: [84, 30], color: "rgba(255,252,244,0.85)", borde: T0},
        {nombre: "nube_2", en: [180, -820], elipse: [102, 34], color: "rgba(255,252,244,0.82)", borde: T0},

        // Casas de cuento apoyadas en la vereda (y = -90)
        casa("casa_1", -420, 210, 440, "#f2dfb8", "#a84438"),
        casa("casa_2", -210, 220, 510, "#e6c69c", "#3c5878"),
        casa("casa_3", 10, 215, 470, "#edd2c4", "#b55638"),
        casa("casa_4", 225, 225, 430, "#d8e0c8", "#7d3846"),

        // Cuerda y banderines festivos
        trazo("cuerda_band", Array.from({length: 13}, (_, i) => [-360 + i * 60, -680 + 38 * S((i / 12) * PI)]), 3, "#4a3222"),
        ...banderines,

        // Vereda de piedra (y = -90 .. -24) y calle empedrada (y = -24 .. +360)
        rect("cal_vereda", -500, -90, 500, -24, "#cbbda6"),
        rect("cal_borde_ver", -500, -30, 500, -22, "#a89880"),
        {nombre: "cal_adoquin", rect: [-500, -22, 500, 360], borde: T0,
            degradado: lineal([0, -22], [0, 360], [[0, "#b8a890"], [0.5, "#9c8b74"], [1, "#7c6d5a"]])},
        // Alfombra roja del desfile por el centro de la calle
        rect("cal_alfombra", -500, -6, 500, 124, "#a82438"),
        rect("cal_alfombra_o1", -500, 0, 500, 7, "#e8b93c"),
        rect("cal_alfombra_o2", -500, 110, 500, 117, "#e8b93c"),

        // Faroles de hierro forjado sobre la vereda (apoyados en y = -30)
        ...[-240, 240].flatMap((fx, i) => [
            rect(`farol_base_${i}`, fx - 12, -52, fx + 12, -30, "#2b2c34"),
            rect(`farol_poste_${i}`, fx - 5, -360, fx + 5, -52, "#353842"),
            {nombre: `farol_cabeza_${i}`, color: "#2b2c34", borde: T0,
                poligono: [[fx - 18, -360], [fx + 18, -360], [fx + 22, -402], [fx - 22, -402]]},
            rect(`farol_vid_${i}`, fx - 12, -396, fx + 12, -366, "#fff0b3"),
            {nombre: `farol_techo_${i}`, color: "#2b2c34", borde: T0,
                poligono: [[fx - 26, -402], [fx, -422], [fx + 26, -402]]},
        ]),

        // Postes dorados con cuerda de terciopelo separando al publico (apoyados en y = -24)
        ...[-290, -100, 100, 290].flatMap((px, i) => [
            rect(`poste_${i}`, px - 4, -108, px + 4, -24, "#d9a226"),
            {nombre: `poste_b_${i}`, en: [px, -112], circulo: {r: 7, lados: 10}, color: "#f2c94c", borde: T0},
        ]),
        trazo("soga_1", [[-290, -98], [-195, -76], [-100, -98]], 6, "#8c1e30"),
        trazo("soga_2", [[-100, -98], [0, -76], [100, -98]], 6, "#8c1e30"),
        trazo("soga_3", [[100, -98], [195, -76], [290, -98]], 6, "#8c1e30"),
    ]);
}

// ------------------------------------------------------------------ 5. LA CIUDAD DESDE ARRIBA (escenas 11 y 12)
export function fondoCiudadArriba() {
    const tejados = [
        [-340, -520, 140, 95, "#b84e38"], [-180, -540, 130, 88, "#c96242"], [140, -530, 150, 92, "#a84434"],
        [-350, -340, 155, 100, "#c45c3e"], [-165, -330, 120, 90, "#9e3e32"], [155, -350, 145, 96, "#ba543c"],
        [-330, -140, 160, 105, "#ad4836"], [-150, -120, 115, 92, "#c86646"], [150, -135, 165, 100, "#9c3d32"],
        [-340, 70, 170, 110, "#ba523a"], [145, 80, 175, 108, "#b04836"],
    ];
    return assetFondo("Fondo: ciudad", [
        // Colinas y praderas de fondo
        {nombre: "ciu_cielo", rect: [-500, -1100, 500, -680], borde: T0,
            degradado: lineal([0, -1100], [0, -680], [[0, "#6fa8d8"], [1, "#cfe4ee"]])},
        {nombre: "ciu_colina1", en: [-220, -660], elipse: [380, 140], color: "#7ca26c", borde: T0},
        {nombre: "ciu_colina2", en: [240, -650], elipse: [380, 150], color: "#6c945c", borde: T0},
        // Terreno de la ciudad
        rect("ciu_base", -500, -680, 500, 360, "#d8cbb2"),

        // Rio azul serpenteante en la parte alta con puente de piedra
        trazo("ciu_rio", [[-500, -590], [-220, -560], [20, -610], [240, -575], [500, -600]], 54, "#5d99be"),
        rect("ciu_puente", -48, -640, 48, -568, "#b5a68e"),
        rect("ciu_puente_b1", -48, -640, -38, -568, "#8c7c66"),
        rect("ciu_puente_b2", 38, -640, 48, -568, "#8c7c66"),

        // Avenida central del desfile que se aleja hacia el horizonte
        {nombre: "ciu_avenida", color: "#e6dcc8", borde: T0,
            poligono: [[-28, -570], [28, -570], [115, 360], [-115, 360]]},
        {nombre: "ciu_alfombra", color: "#a82438", borde: T0,
            poligono: [[-10, -570], [10, -570], [42, 360], [-42, 360]]},

        // Plaza redonda con fuente en el centro
        {nombre: "ciu_plaza", en: [0, -220], elipse: [110, 72], color: "#ebe3d2", borde: T0},
        {nombre: "ciu_fuente", en: [0, -220], elipse: [34, 22], color: "#76b4d6", borde: "#b5a68e"},
        {nombre: "ciu_fuente_c", en: [0, -220], circulo: {r: 8, lados: 10}, color: "#f4f0e4", borde: T0},

        // Manzanas de tejados terracota con caballete
        ...tejados.flatMap(([x, y, w, h, c], i) => [
            rect(`tej_s_${i}`, x + 6, y + 6, x + w + 6, y + h + 6, "rgba(30,20,14,0.22)"),
            rect(`tej_${i}`, x, y, x + w, y + h, c),
            rect(`tej_cab_${i}`, x + 6, y + h / 2 - 4, x + w - 6, y + h / 2 + 4, "#e0845e"),
        ]),

        // Arboles verdes de parque salpicando la ciudad
        ...[[-230, -410], [-140, -230], [220, -420], [240, -210], [-210, 10], [210, 20], [-280, -230]].map(([x, y], i) =>
            ({nombre: `ciu_arb_${i}`, en: [x, y], circulo: {r: 22 + (i % 3) * 5, lados: 12}, color: i % 2 ? "#4e7c44" : "#5e8f52", borde: T0})),
    ]);
}
