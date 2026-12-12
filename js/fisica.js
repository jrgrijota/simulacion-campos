// ═══════════════════════════════════════════════════════════════════
//  FÍSICA Y DATOS DE «CAMPOS: GRAVEDAD Y ELECTRICIDAD»
//  Todo en un solo sitio, con su fuente. Las cuentas van en SI; el plano
//  usa unidades cómodas (cm en eléctrico, miles de km en gravitatorio).
//
//  Constantes (CODATA 2018 redondeadas): k = 8,99·10⁹ N·m²/C²,
//  G = 6,67·10⁻¹¹ N·m²/kg², e = 1,60·10⁻¹⁹ C, mₑ = 9,11·10⁻³¹ kg,
//  mₚ = 1,67·10⁻²⁷ kg, m(α) = 6,64·10⁻²⁷ kg.
//  Tierra (NASA, Earth Fact Sheet): GM = 398 600 km³/s², R = 6371 km.
//  Luna (NASA, Moon Fact Sheet): GM = 4903 km³/s², R = 1737 km,
//  distancia media 384 400 km. EEI: unos 400 km de altura (r = 6771 km).
//  Geoestacionaria: r = 42 164 km.
// ═══════════════════════════════════════════════════════════════════
const DATOS = {
    k: 8.99e9, G: 6.67e-11, e: 1.602e-19, g0: 9.8,
    GMt: 398.6,        // Tierra, en Mm³/s² · 10⁶ → V (MJ/kg) = −GM / r (r en Mm), g (N/kg) = GM / r² · 1000 / 10⁶… ver gEn()
    GMl: 4.903,        // Luna
    Rt: 6.371, Rl: 1.737, D: 384.4,   // en miles de km (Mm)
    Mt: 5.97e24,
    Ml: 0.0123,        // masa de la Luna en masas terrestres
    rEEI: 6.771, rGeo: 42.164,
    L1: 326.4,         // punto de Lagrange L1, a unos 326 000 km de la Tierra
};
// g (N/kg) a r Mm de una masa con GM en Mm³/s²: GM·10¹⁸ / (r·10⁶)² = GM/r² · 10⁶… (398,6 / 6,771² = 8,69)
const gDe = (GM, r) => GM / (r * r);
// V (MJ/kg): −GM·10¹⁸ / (r·10⁶) J/kg = −GM/r · 10¹² J/kg… en MJ: −GM / r
const VgDe = (GM, r) => -GM / r;

// Partículas del modo «Lanzar» (q en e, m en kg)
const PARTICULAS = {
    electron: { nombre: 'Electrón', q: -1, m: 9.109e-31, col: '#4ea8ff', vRef: 2e7, vMin: 0.5e7, vMax: 4e7, ud: 1e7, signo: -1 },
    proton:   { nombre: 'Protón', q: 1, m: 1.673e-27, col: '#ff6b5e', vRef: 4e5, vMin: 1e5, vMax: 6e5, ud: 1e5, signo: 1 },
    alfa:     { nombre: 'Partícula α', q: 2, m: 6.645e-27, col: '#ffb36b', vRef: 3e5, vMin: 1e5, vMax: 6e5, ud: 1e5, signo: 1 },
};
const TUBO = { L: 0.10, d: 0.04, Lp: 0.10 };      // placas de 10 cm separadas 4 cm; pantalla 10 cm después

// Configuraciones de partida del plano eléctrico (q en nC, posición en px del mundo de 880 × 540; 50 px = 1 cm)
const PXCM = 50;
const PRESETS_E = {
    una:      [[4, 440, 270]],
    opuestas: [[4, 240, 300], [-2, 640, 300]],
    iguales:  [[2, 270, 270], [2, 610, 270]],
    tres:     [[3, 250, 340], [-3, 610, 340], [2, 430, 140]],
};
// Plano gravitatorio del modo 1: 10 px = 1000 km, distancias y tamaños a escala (M en masas terrestres)
const PXMM = 10;
const PRESETS_G = {
    tierra:   [[1, 300, 270]],
    luna:     [[1, 250, 270], [DATOS.Ml, 690, 270]],
    dos:      [[1, 250, 270], [1, 630, 270]],
    tres:     [[1, 230, 330], [0.5, 640, 330], [0.25, 450, 120]],
};
// Modo 2 gravitatorio: Tierra y Luna a su distancia real; sus tamaños, ×3
const TL = { xT: 150, xL: 750, y: 280 };
TL.px = (TL.xL - TL.xT) / DATOS.D;                 // px por cada 1000 km (1,56)

// Campo y potencial de un conjunto de fuentes en un punto (x, y) del plano
//   eléctrico: fuentes [{ q (nC), x, y }] → E en N/C, V en V
//   gravitatorio: fuentes [{ M (masas terrestres), x, y }] con escala px por Mm → g en N/kg, V en MJ/kg
function campoE(F, x, y) {
    let ex = 0, ey = 0, v = 0;
    for (const s of F) {
        const dx = (x - s.x) / PXCM / 100, dy = (y - s.y) / PXCM / 100, r = Math.max(Math.hypot(dx, dy), 1e-4), E = DATOS.k * s.q * 1e-9 / (r * r);
        ex += E * dx / r; ey += E * dy / r; v += DATOS.k * s.q * 1e-9 / r;
    }
    return [ex, ey, v];
}
function aporteE(s, x, y) {
    const dx = (x - s.x) / PXCM / 100, dy = (y - s.y) / PXCM / 100, r = Math.max(Math.hypot(dx, dy), 1e-4), E = DATOS.k * s.q * 1e-9 / (r * r);
    return { ex: E * dx / r, ey: E * dy / r, r, mod: Math.abs(E) };
}
function radioCuerpo(s) { return s.M === DATOS.Ml ? DATOS.Rl : DATOS.Rt * Math.cbrt(s.M); }
function campoG(F, x, y, px) {
    let gx = 0, gy = 0, v = 0;
    for (const s of F) {
        const dx = (x - s.x) / px, dy = (y - s.y) / px, R = radioCuerpo(s) * (s.k || 1), r = Math.max(Math.hypot(dx, dy), 1e-3), GM = DATOS.GMt * s.M;
        // dentro del cuerpo, campo de una esfera homogénea (crece con r); potencial continuo
        const rr = Math.max(r, R);
        const g = r >= R ? gDe(GM, r) : gDe(GM, R) * r / R;
        gx -= g * dx / r; gy -= g * dy / r;
        v += r >= R ? VgDe(GM, rr) : -GM * (3 * R * R - r * r) / (2 * R * R * R);
    }
    return [gx, gy, v];
}
function aporteG(s, x, y, px) {
    const dx = (x - s.x) / px, dy = (y - s.y) / px, r = Math.max(Math.hypot(dx, dy), 1e-3), g = gDe(DATOS.GMt * s.M, r);
    return { ex: -g * dx / r, ey: -g * dy / r, r, mod: g };
}
// Desviación de una partícula entre las placas: a = q·E / m
function aceleracion(P, tension) { return P.q * DATOS.e * (tension / TUBO.d) / P.m; }
