// Enfield: la familia, siempre en penumbra y sin cara (reglas de la historia: no se parecen a nadie, la camara nunca es la familia).
// Cartones 3D con los pies en (0, 0); 1 m = 200 px.
import {r1, T0, P2, curva} from "./base.mjs";
const pz = (nombre, pts, color, extra = {}) => ({nombre, poligono: P2(pts), color, borde: T0, ...extra});

// la madre, de pie, a contraluz (la luz viene de atras: un borde calido la recorta)
export function madre(n, x, z, {claves, borde = "#a87a48", cuerpo = "#120e0c"} = {}) {
    const sil = curva([[-16, 0], [-18, -60], [-22, -110], [-46, -116], [-52, -160], [-56, -210], [-50, -240], [-34, -262], [-20, -268], [-16, -280], [-30, -292], [-34, -316], [-26, -336], [0, -344],
        [26, -336], [34, -316], [30, -292], [16, -280], [20, -268], [34, -262], [50, -240], [56, -210], [52, -160], [46, -116], [22, -110], [18, -60], [16, 0], [4, 0], [3, -70], [-3, -70], [-4, 0]], 3);
    const halo = sil.map(([px, py]) => [px * 1.035 + (px > 0 ? 2 : 0), py * 1.012]);
    return {nombre: n, en: [r1(x), 0], z, ...(claves ? {claves} : {}), partes: [
        pz(n + "_b", halo, borde), pz(n + "_c", sil, cuerpo),
        // pelo con volumen (permanente de los 70), un poco mas claro en el borde
        pz(n + "_p", curva([[-36, -300], [-40, -326], [-28, -346], [0, -352], [28, -346], [40, -326], [36, -300], [42, -284], [28, -276], [18, -290], [-18, -290], [-28, -276], [-42, -284]], 3), "#1a1410"),
        pz(n + "_pb", [[38, -330], [44, -300], [42, -284], [38, -290], [40, -306]], borde),
        // la falda se insinua
        pz(n + "_f", [[-30, -116], [30, -116], [36, -62], [-36, -62]], "#18120f")]};
}

// una nina sentada en el borde de la cama, de espaldas a la camara (pelo hasta los hombros, camison)
export function ninaEspaldas(n, x, y, z, {claves, camison = "#2e3446", pelo = "#18120e", luz = "#5a6a8a"} = {}) {
    return {nombre: n, en: [r1(x), y], z, ...(claves ? {claves} : {}), partes: [
        pz(n + "_t", curva([[-50, 0], [-54, -40], [-50, -90], [-40, -130], [-30, -150], [30, -150], [40, -130], [50, -90], [54, -40], [50, 0]], 4), camison),
        pz(n + "_tl", curva([[44, -130], [52, -90], [56, -40], [52, 0], [46, 0], [48, -60], [42, -120]], 3), luz),
        pz(n + "_bi", curva([[-40, -130], [-58, -96], [-62, -40], [-54, -20], [-46, -30], [-48, -90]], 3), camison),
        pz(n + "_bd", curva([[40, -130], [58, -96], [62, -40], [54, -20], [46, -30], [48, -90]], 3), camison),
        pz(n + "_cu", [[-9, -150], [9, -150], [8, -162], [-8, -162]], "#2a221c"),
        pz(n + "_ca", curva([[-30, -168], [-32, -196], [-22, -216], [0, -222], [22, -216], [32, -196], [30, -168], [36, -140], [26, -132], [12, -150], [-12, -150], [-26, -132], [-36, -140]], 3), pelo),
        pz(n + "_cl", curva([[24, -210], [32, -192], [34, -160], [36, -140], [30, -138], [30, -170], [26, -196]], 3), luz)]};
}

// una nina de pie, de espaldas y a contraluz (solo silueta, sin cara). Pies en (0, 0), ~290 px de alto.
// pose "escoba": brazos arriba juntos (sostiene un palo); "salto": brazos arriba y abiertos, rodillas dobladas.
// Los brazos van en otro objeto (`n + "_brazos"`) para que suban y bajen con claves propias.
export function ninaSombra(n, x, y, z, {pose = "escoba", claves, brazosClaves, cuerpo = "#0b0a0d", borde = "#4a5a7a"} = {}) {
    const salto = pose === "salto";
    const piernas = salto ? [[-14, -70], [-16, -40], [-22, -26], [-10, -22], [-4, -60], [4, -60], [10, -22], [22, -26], [16, -40], [14, -70]]
        : [[-14, -70], [-13, 0], [-5, 0], [-4, -60], [4, -60], [5, 0], [13, 0], [14, -70]];
    const sil = curva([[-26, -222], [-34, -150], [-44, -70], ...piernas.slice(1, -1), [44, -70], [34, -150], [26, -222], [12, -228], [0, -230], [-12, -228]], 3);
    const cuerpoO = {nombre: n, en: [r1(x), y], z, ...(claves ? {claves} : {}), partes: [
        pz(n + "_b", sil.map(([px, py]) => [px * 1.05, py * 1.01]), borde), pz(n + "_c", sil, cuerpo),
        pz(n + "_cu", [[-8, -226], [8, -226], [7, -238], [-7, -238]], cuerpo),
        pz(n + "_ca", curva([[-26, -232], [-28, -262], [-18, -282], [0, -288], [18, -282], [28, -262], [26, -232], [30, -214], [18, -208], [0, -222], [-18, -208], [-30, -214]], 3), cuerpo),
        pz(n + "_cl", curva([[20, -278], [28, -258], [30, -230], [32, -214], [27, -213], [25, -240], [23, -262]], 3), borde)]};
    const brazo = (s) => salto ? [[s * 22, -220], [s * 34, -228], [s * 62, -330], [s * 54, -336], [s * 40, -300]]
        : [[s * 22, -220], [s * 32, -228], [s * 12, -336], [s * 4, -334], [s * 14, -290]];
    const brazos = {nombre: n + "_brazos", en: [r1(x), y], z: z - 1, ...(brazosClaves ? {claves: brazosClaves} : {}), partes: [-1, 1].flatMap((s) => [
        pz(`${n}_br${s}b`, brazo(s).map(([px, py]) => [px * 1.08, py * 1.01]), borde), pz(`${n}_br${s}`, brazo(s), cuerpo)])};
    return [cuerpoO, brazos];
}
