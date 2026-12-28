// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «CAMPOS: GRAVEDAD Y ELECTRICIDAD» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física y datos (con su fuente): js/fisica.js. Líneas, equipotenciales y mapa: js/campo.js.
//  Dibujos del boceto aprobado: js/dibujo.js.
//
//  Retícula «escena grande» como Presión en fluidos: tarjeta de la escena de
//  880 × 680 a la izquierda (plano de 540 arriba y mandos debajo) y columna
//  de 434 a la derecha con el panel de estado, el papel o la gráfica
//  (ampliable) y «Piensa y comprueba». Móvil: una columna de 370.
//
//  Modo 1, «El mapa del campo»: cargas o masas, líneas, sonda y superposición.
//  Modo 2, «Potencial y energía»: mapa de potencial, equipotenciales y trabajo por dos caminos.
//  Modo 3, «Lanzar en el campo»: tubo de rayos catódicos (solo eléctrico).
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;
const MODOS = ['mapa', 'potencial', 'lanzar'];
const MASAS = [DATOS.Ml, 0.05, 0.1, 0.25, 0.5, 1, 1.5, 2];
const A_G = (() => { const a = -25 * RAD; return [DATOS.Rt * Math.cos(a), DATOS.Rt * Math.sin(a)]; })();
const R_NEUTRO = DATOS.D / (1 + Math.sqrt(DATOS.Ml));

const copia = (L) => L.map(([v, x, y]) => ({ v, x, y }));
const S = {
    modo: 'mapa', campo: 'e', zoom: null, tag: '', tagT0: 0, t: 0,
    selloK: '', selloT0: 0, selloHasta: 0, selloTxt: null, selloVisto: '',
    // Modo 1
    fuentes: { e: copia(PRESETS_E.opuestas), g: copia(PRESETS_G.tierra) }, preset: { e: 'opuestas', g: 'tierra' },
    selF: { e: 0, g: 0 }, foco: null,
    sonda: { e: { x: 470, y: 440 }, g: { x: 300 + 6.771 * PXMM * Math.cos(-0.5), y: 270 + 6.771 * PXMM * Math.sin(-0.5) } },
    lineas: true, rejilla: true, equi: false, prueba: null, arrastra: null,
    // Modo 2
    nave: { X: R_NEUTRO, Y: 0 }, qp: { x: 560, y: 150 }, Ae: { x: 120, y: 120 },
    mapaPot: true, equi2: true, lineas2: false, caminos: null,
    // Modo 3
    part: 'electron', tension: 200, vel: 2e7, lineas3: true, vectores: true, conG: true, disparo: null, impactos: [],
};
const FS = () => S.fuentes[S.campo];
const PLANO = () => {
    if (S.modo === 'potencial' && S.campo === 'g') return planoG2();
    return S.campo === 'e' ? planoE(FS().map(s => ({ q: s.v, x: s.x, y: s.y }))) : planoG1(FS().map(s => ({ M: s.v, x: s.x, y: s.y })));
};
const claveFuentes = () => S.modo === 'potencial' && S.campo === 'g' ? 'TL' : S.campo + FS().map(s => [s.v, Math.round(s.x), Math.round(s.y)].join(',')).join(';');

// Colores de cada tema para lo que rodea a la escena (texto del panel, curvas en el papel)
const TEMA_PROPIO = {
    pizarra:   { gV: '#a3195f', gDisc: '#3d6f9c', gCampo: '#0f8a5f', ejePapel: '#6f8aa1', cursor: '#00c8ff', mut: '#b5d3ec', linea: '#2d6996', tagNeutro: '#9fc4e0', gPunto: '#ffd84a', piensaBg: '#0e2b45', piensaTit: '#ffd84a', piensaNum: '#071a2b', pos: '#c43c30', neg: '#1f6fc4' },
    dia:       { gV: '#a3195f', gDisc: '#3d6f9c', gCampo: '#0f8a5f', ejePapel: '#6f8aa1', cursor: '#0369a1', mut: '#3f5f7a', linea: '#a9c6de', tagNeutro: '#9fc4e0', gPunto: '#ffd84a', piensaBg: '#f7fbff', piensaTit: '#9a4708', piensaNum: '#ffffff', pos: '#c43c30', neg: '#1f6fc4' },
    marca:     { gV: '#be185d', gDisc: '#475569', gCampo: '#0f766e', ejePapel: '#94a3b8', cursor: '#0369a1', mut: '#475569', linea: '#cbd5e1', tagNeutro: '#cbd5e1', gPunto: '#facc15', piensaBg: '#ffffff', piensaTit: '#6d28d9', piensaNum: '#ffffff', pos: '#c43c30', neg: '#1f6fc4' },
    contraste: { gV: '#ff8fc7', gDisc: '#ffffff', gCampo: '#00ff88', ejePapel: '#ffffff', cursor: '#00ffff', mut: '#dddddd', linea: '#ffff00', tagNeutro: '#ffffff', gPunto: '#ffff00', piensaBg: '#000000', piensaTit: '#ffff00', piensaNum: '#000000', pos: '#ff7a6c', neg: '#6cb8ff' },
};

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 540 },
        mandos: { x: 0, y: 540, w: 880, h: 140 }, panel: { x: 896, y: 0, w: 434, h: 262 }, graf: { x: 896, y: 274, w: 434, h: 246 }, piensa: { x: 896, y: 532, w: 434, h: 148 } };
}
const MOV = { s: 370 / 880 };
function retMovil() {
    const HE = Math.round(SH * MOV.s), hM = { mapa: 334, potencial: 334, lanzar: 334 }[S.modo], hP = 282, hG = 250, hQ = 184;
    const y2 = HE + 14, y3 = y2 + hM + 14, y4 = y3 + hP + 14, y5 = y4 + hG + 14;
    return { W: 370, H: y5 + hQ + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        mandos: { x: 0, y: y2, w: 370, h: hM }, panel: { x: 0, y: y3, w: 370, h: hP }, graf: { x: 0, y: y4, w: 370, h: hG }, piensa: { x: 0, y: y5, w: 370, h: hQ } };
}
function colocarMandos() {
    if (!LAY) return;
    const M = LAY.mandos, m = LAY.movil;
    MODOS.forEach(k => colocarSobreLienzo($('mandos-' + k), m ? { x: M.x + 16, y: M.y + 12, w: M.w - 32 } : { x: 24, y: M.y + 9, w: M.w - 48 }, CV_W, CV_H));
    colocarZoom();
}

// ═════════ TARJETAS, PAPEL Y SELLO ═════════
function tarjetaE(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function papel(x, y, w, h) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
}
function ponerSello(k, t, sub, seg = 4.5) {
    if (S.selloVisto === k) return;
    S.selloVisto = k; S.selloK = k; S.selloT0 = millis(); S.selloHasta = S.t + seg; S.selloTxt = [t, sub];
    anunciar({ tag: 'sello-' + k + Date.now(), txt: t + ' ' + sub });
}
const haySello = () => S.selloK && S.t < S.selloHasta;
function quitarSello() { S.selloK = ''; S.selloVisto = ''; }

// ═════════ CACHÉ DEL CAMPO ═════════
const CACHE = { clave: '', lineas: null, equi: null, mapa: null };
function campoActual() {
    const k = claveFuentes() + '|' + S.modo;
    if (CACHE.clave !== k) { CACHE.clave = k; CACHE.lineas = CACHE.equi = CACHE.mapa = null; CACHE.Pl = PLANO(); }
    return CACHE;
}
const lineasDe = (C) => C.lineas || (C.lineas = lineasCampo(C.Pl));
const equiDe = (C) => C.equi || (C.equi = equipotenciales(C.Pl));
const mapaDe = (C) => C.mapa || (C.mapa = mapaPotencial(C.Pl));

// ═════════ DIBUJO COMÚN DEL PLANO ═════════
function dibujarLineas(L, col, op = 0.62, w = 1.7) {
    L.forEach(pts => {
        polilinea(pts, { s: col, sw: w, op });
        [0.3, 0.68].forEach(fr => {
            const i = Math.floor(pts.length * fr); if (i < 2 || i >= pts.length - 1) return;
            const [x1, y1] = pts[i - 1], [x2, y2] = pts[i + 1], [x, y] = pts[i];
            if (x < 4 || x > SW - 4 || y < 4 || y > SH - 4) return;
            const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
            forma(`M${x + 7 * c} ${y + 7 * s}L${x - 6 * c + 5 * s} ${y - 6 * s - 5 * c}L${x - 6 * c - 5 * s} ${y - 6 * s + 5 * c}Z`, { f: col, op: Math.min(1, op + 0.2) });
        });
    });
}
function dibujarEqui(C, etiquetas, soloEtiquetas) {
    const unidad = C.Pl.tipo === 'e' ? ' V' : '';
    if (!soloEtiquetas) equiDe(C).forEach(o => {
        if (!o.segs.length) return;
        let d = '';
        o.segs.forEach(([p, q]) => { d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; });
        if (o.cero || o.neutro) forma(d, { s: '#ffffff', sw: 2, dash: [6, 5], op: 0.85 });
        else forma(d, { s: CO.EQ, sw: 1.5, op: 0.78 });
    });
    if (!etiquetas) return;
    // rótulos sin pisarse entre sí ni tapar las fuentes ni el punto de medida
    const fp = fuentesPx(C.Pl), puestos = [], ocupado = (x, y) => puestos.some(([a, b]) => Math.abs(a - x) < 66 && Math.abs(b - y) < 30) || fp.some(s => Math.hypot(x - s.x, y - (s.y + s.r + 20)) < 40 || Math.hypot(x - s.x, y - s.y) < s.r + 22) || evitarEqui.some(([a, b, r]) => Math.hypot(x - a, y - b) < r);
    equiDe(C).slice().sort((a, b) => (a.cero ? -1 : Math.abs(a.n)) - (b.cero ? -1 : Math.abs(b.n))).forEach(o => {
        if (o.neutro || !o.cands) return;
        const c = o.cands.find(([x, y]) => !ocupado(x, y)); if (!c) return;
        puestos.push(c);
        const t = o.cero ? i18n.t('0 V (referencia)') : (C.Pl.tipo === 'e' ? miles(o.n) + unidad : f1(o.n, o.n % 1 ? 1 : 0));
        chipC(c[0], c[1], t, o.cero ? '#ffffff' : CO.EQ, 15);
    });
}
let evitarEqui = [];
// Sitio para una cabeza de lectura de w × h junto a (px, py): la que menos tapa
function colocarCabeza(px, py, w, h, evitar) {
    const cands = [[60, -h - 40], [60, 40], [-w - 60, -h - 40], [-w - 60, 40], [-w / 2, -h - 70], [-w / 2, 70], [60, -h / 2], [-w - 60, -h / 2]];
    let mejor = null;
    cands.forEach(([dx, dy], i) => {
        const bx = limita(px + dx, 12, SW - w - 12), by = limita(py + dy, 12, SH - h - 40);
        let pen = i * 2 + Math.abs(bx - (px + dx)) * 3 + Math.abs(by - (py + dy)) * 3;
        evitar.forEach(([x, y, r]) => { const cx = limita(x, bx, bx + w), cy = limita(y, by, by + h), d = Math.hypot(x - cx, y - cy); if (d < r) pen += 400 * (1 - d / r) + 200; });
        if (px > bx - 20 && px < bx + w + 20 && py > by - 20 && py < by + h + 20) pen += 3000;
        if (!mejor || pen < mejor[2]) mejor = [bx, by, pen];
    });
    return mejor;
}
// Rejilla de vectores: todas del mismo largo, más vivas donde el campo es más intenso
function dibujarRejilla(C) {
    const fp = fuentesPx(C.Pl), [m0, m1] = C.Pl.tipo === 'e' ? [150, 1.5e5] : [0.03, 12];
    for (let y = 22; y < SH; y += 44) for (let x = 22; x < SW; x += 44) {
        if (fp.some(s => Math.hypot(x - s.x, y - s.y) < s.r + 10)) continue;
        const [ex, ey] = C.Pl.f(x, y), m = Math.hypot(ex, ey);
        if (!(m > 0)) continue;
        const k = limita(Math.log(m / m0) / Math.log(m1 / m0), 0.08, 1), ux = ex / m * 9, uy = ey / m * 9;
        const a = Math.atan2(uy, ux), c = Math.cos(a), s = Math.sin(a);
        forma(`M${x - ux} ${y - uy}L${x + ux * 0.5} ${y + uy * 0.5}`, { s: CO.CAMPO, sw: 1.8, op: k, lc: 'round' });
        forma(`M${x + ux} ${y + uy}L${x + ux - 6 * c + 4 * s} ${y + uy - 6 * s - 4 * c}L${x + ux - 6 * c - 4 * s} ${y + uy - 6 * s + 4 * c}Z`, { f: CO.CAMPO, op: k });
    }
}
// Fuentes del plano 1 (o del 2 eléctrico)
function dibujarFuentes(enfocada) {
    FS().forEach((s, i) => {
        const sel = enfocada === i, chip = S.campo === 'e' ? 'q' + '₁₂₃₄'[i] + ' ' + (s.v > 0 ? '+' : '−') + Math.abs(s.v) + ' nC' : nombreMasa(s.v);
        if (S.campo === 'e') cargaD(s.x, s.y, s.v, { sel, chip });
        else {
            const r = radioCuerpo({ M: s.v }) * PXMM;
            if (s.v === DATOS.Ml) lunaD(s.x, s.y, r, { sel }); else if (s.v >= 0.5) tierraD(s.x, s.y, r, { sel }); else planetaD(s.x, s.y, r, { sel });
            chipC(s.x, s.y + r + 18, chip, CO.claro);
        }
    });
}
function nombreMasa(M) {
    if (M === DATOS.Ml) return i18n.t('Luna');
    if (M === 1) return i18n.t('Tierra');
    return f1(M, M < 0.1 ? 2 : M % 1 ? 2 : 0).replace(/,?0+$/, '') + ' Mₜ';
}

// ═════════ MODO 1 · EL MAPA DEL CAMPO ═════════
function sondaLectura() {
    const p = S.sonda[S.campo], C = campoActual(), [ex, ey, v] = C.Pl.f(p.x, p.y);
    const comps = FS().map(s => S.campo === 'e' ? aporteE({ q: s.v, x: s.x, y: s.y }, p.x, p.y) : aporteG({ M: s.v, x: s.x, y: s.y }, p.x, p.y, PXMM));
    return { ex, ey, v, mod: Math.hypot(ex, ey), comps };
}
const escalaVec = () => S.campo === 'e' ? 0.0062 : 11;     // px por N/C · px por N/kg
function colorComp(i) {
    const s = FS()[i];
    if (S.campo === 'e') return s.v > 0 ? CO.POS : CO.NEG;
    return s.v === DATOS.Ml ? '#c9d3dc' : s.v >= 0.5 ? '#7fc4ff' : '#ffab78';
}
function txtCampo(m) { return S.campo === 'e' ? sig3(m) + ' N/C' : f1(m, m < 1 ? 2 : 1) + ' N/kg'; }
function txtPot(v) { return S.campo === 'e' ? miles(v) + ' V' : f1(v, Math.abs(v) < 10 ? 2 : 1) + ' MJ/kg'; }
function dibujarMapa(m) {
    const C = campoActual(), p = S.sonda[S.campo], L = sondaLectura(), foco = S.foco;
    fondoPlano(S.rejilla ? 0.4 : 0.9);
    evitarEqui = [[p.x, p.y, 70]];
    if (S.equi) dibujarEqui(C, !m);
    if (S.rejilla) dibujarRejilla(C);
    if (S.lineas) dibujarLineas(lineasDe(C), CO.LIN, S.prueba ? 0.4 : 0.62);
    // la carga (o masa) de prueba soltada: su línea de campo y su camino real
    const Pr = S.prueba;
    if (Pr) {
        polilinea(Pr.linea, { s: '#ffffff', sw: 3, op: 0.95 });
        polilinea(Pr.tray, { s: CO.TRAY, sw: 3.2, dash: [2, 7], op: 0.95 });
        disco(Pr.x0, Pr.y0, 4, '#ffffff', 1, INK, 1.5);
        if (S.campo === 'e') cargaPruebaD(Pr.x, Pr.y); else masaPruebaD(Pr.x, Pr.y);
        if (!m) {
            const li = Pr.linea[Math.floor(Pr.linea.length * 0.62)] || [Pr.x0, Pr.y0];
            llamada(limita(li[0] + 14, 20, SW - 190), limita(li[1] - 22, 24, SH - 24), i18n.t('su línea de campo'), '#ffffff');
            llamada(limita(Pr.x0 - 10, 200, SW - 20), limita(Pr.y0 + 40, 24, SH - 24), S.campo === 'e' ? i18n.t('el camino real de la carga soltada') : i18n.t('el camino real de la masa soltada'), CO.TRAY, 'end');
            if (Pr.fin === 'sale') llamada(limita(Pr.x, 90, SW - 90), limita(Pr.y, 30, SH - 30), i18n.t('sigue alejándose…'), CO.TRAY, 'middle');
        }
    }
    dibujarFuentes(typeof foco === 'number' ? foco : -1);
    // la sonda y sus vectores (cada aportación y la suma)
    const k = escalaVec(), tope = 118;
    if (L.comps.length > 1 && L.comps.length <= 3 && L.mod > 0) {
        const t = vector(p.x, p.y, L.ex * k, L.ey * k, CO.CAMPO, 4.6, tope);
        L.comps.forEach((c, i) => vector(p.x, p.y, c.ex * k, c.ey * k, colorComp(i), 2.6, tope, m ? null : [[S.campo === 'e' ? 'E' : 'g'], ['₁₂₃'[i], true]]));
        if (!t.corte) forma(`M${p.x + L.comps[0].ex * k} ${p.y + L.comps[0].ey * k}L${t.x} ${t.y}`, { s: CO.claro, sw: 1.3, dash: [5, 5], op: 0.75 });
        vector(p.x, p.y, L.ex * k, L.ey * k, CO.CAMPO, 4.6, tope, m ? null : [[S.campo === 'e' ? 'E' : 'g']]);
    } else if (L.mod > 0) vector(p.x, p.y, L.ex * k, L.ey * k, CO.CAMPO, 4.6, tope, m ? null : [[S.campo === 'e' ? 'E' : 'g']]);
    sondaD(p.x, p.y, { sel: foco === 'sonda' });
    // bandeja: cargas o masas
    if (S.campo === 'e') bandejaD(24, 20, [(x, y) => cargaD(x, y, 1, { r: 15 }), (x, y) => cargaD(x, y, -1, { r: 15 })], m);
    else bandejaD(24, 20, [(x, y) => tierraD(x, y, 17), (x, y) => lunaD(x, y, 12)], m);
    if (m) return;
    // cabeza de lectura junto a la sonda
    // la cabeza va donde menos tape: fuentes, vectores y su rótulo
    const evitar = FS().map(s => [s.x, s.y, (S.campo === 'e' ? radioCarga(s.v) : radioCuerpo({ M: s.v }) * PXMM) + 46]);
    const tip = (vx, vy) => { const Lm = Math.hypot(vx, vy) * k, f = Lm > 118 ? 118 / Lm : 1; return [p.x + vx * k * f, p.y + vy * k * f, 40]; };
    evitar.push(tip(L.ex, L.ey)); L.comps.forEach(c => evitar.push(tip(c.ex, c.ey))); evitar.push([p.x + 40, p.y + 40, 34], [90, 50, 80], [140, 50, 80]);
    if (Pr) evitar.push([Pr.x, Pr.y, 30]);
    const [bx, by] = colocarCabeza(p.x, p.y, 190, 98, evitar);
    forma(`M${p.x} ${p.y}L${limita(p.x, bx, bx + 190)} ${limita(p.y, by, by + 68)}`, { s: CO.headEdge, sw: 1.5, op: 0.9 });
    cabezaLect(bx, by, 190, txtCampo(L.mod), 'V = ' + txtPot(L.v), i18n.t('punto de medida'), CO.claro);
    escalaD(700, 512, S.campo === 'e' ? 50 : 50, S.campo === 'e' ? '1 cm' : '5000 km');
    if (S.campo === 'g') rotuloEsc(SW - 16, 18, i18n.t('tamaños y distancias a escala'), 'end');
    if (haySello()) selloPapel(p.x > SW / 2 ? 40 : SW - 330, p.y > SH / 2 ? 110 : SH - 120, S.selloTxt[0], S.selloTxt[1], S.selloT0);
}
// Soltar una carga (o masa) de prueba en reposo donde está la sonda
function soltarPrueba() {
    if (S.modo !== 'mapa') return;
    const p = S.sonda[S.campo], C = campoActual();
    S.prueba = { x0: p.x, y0: p.y, x: p.x, y: p.y, vx: 0, vy: 0, tray: [[p.x, p.y]], linea: lineaPorPunto(C.Pl, p.x, p.y), fin: '', t: 0 };
    quitarSello();
    if (TIEMPO.pausa && TIEMPO.ui) TIEMPO.ui.pausar(false);
    anunciar({ tag: 'soltar-' + Date.now(), txt: i18n.t(S.campo === 'e' ? 'Carga de prueba soltada en reposo en el punto de medida.' : 'Masa de prueba soltada en reposo en el punto de medida.') });
    actualizarUI();
}
function avanzarPrueba(dt) {
    const Pr = S.prueba; if (!Pr || Pr.fin) return;
    const C = campoActual(), fp = fuentesPx(C.Pl), K = S.campo === 'e' ? 0.0045 : 9;
    let t = 0;
    while (t < dt) {
        const [ex, ey] = C.Pl.f(Pr.x, Pr.y), ax = K * ex, ay = K * ey, v = Math.hypot(Pr.vx, Pr.vy), a = Math.hypot(ax, ay);
        const h = Math.min(dt - t, 1.2 / Math.max(1, v), Math.sqrt(2.4 / Math.max(1e-6, a)), 0.05);
        Pr.vx += ax * h; Pr.vy += ay * h; Pr.x += Pr.vx * h; Pr.y += Pr.vy * h; t += h; Pr.t += h;
        const ult = Pr.tray[Pr.tray.length - 1];
        if (Math.hypot(Pr.x - ult[0], Pr.y - ult[1]) > 3) Pr.tray.push([Pr.x, Pr.y]);
        const choca = fp.find(s => Math.hypot(Pr.x - s.x, Pr.y - s.y) < s.r + 6);
        if (choca) { Pr.fin = 'choca'; break; }
        if (Pr.x < 6 || Pr.x > SW - 6 || Pr.y < 6 || Pr.y > SH - 6) { Pr.x = limita(Pr.x, 6, SW - 6); Pr.y = limita(Pr.y, 6, SH - 6); Pr.fin = 'sale'; break; }
        if (Pr.t > 30) { Pr.fin = 'tiempo'; break; }
    }
    if (Pr.fin) {
        Pr.tray.push([Pr.x, Pr.y]);
        // ¿se separó de su línea de campo?
        let sep = 0; Pr.tray.forEach(([x, y]) => { let d = 1e9; for (let i = 0; i < Pr.linea.length; i += 2) d = Math.min(d, Math.hypot(x - Pr.linea[i][0], y - Pr.linea[i][1])); sep = Math.max(sep, d); });
        Pr.sep = sep;
        if (sep > 14) { ponerSello('nosigue', i18n.t('¡NO SIGUE LA LÍNEA!'), i18n.t('la fuerza cambia su velocidad')); RETOS_ESCENA.hecho('soltar'); }
        anunciar({ tag: 'fin-' + Date.now(), txt: Pr.fin === 'choca' ? i18n.t('Ha chocado.') : Pr.fin === 'sale' ? i18n.t('Sale del plano y sigue alejándose.') : '' });
    }
}
function avanzarMapa(dt) {
    avanzarPrueba(dtDelFotograma(dt, 1 / 60));
    const L = sondaLectura();
    if (S.campo === 'g') {
        const T = FS().find(s => s.v === 1), p = S.sonda.g;
        if (T && FS().length === 1) { const r = Math.hypot(p.x - T.x, p.y - T.y) / PXMM; if (Math.abs(r - DATOS.rEEI) < 0.12 && !S.arrastra) { ponerSello('eei', i18n.t('¡8,7 N/kg EN LA EEI!'), i18n.t('allí sí hay gravedad')); RETOS_ESCENA.hecho('eei'); } }
    } else if (FS().length >= 2 && !S.arrastra) {
        const suma = L.comps.reduce((a, c) => a + c.mod, 0);
        if (L.mod < 0.03 * suma) { ponerSello('nulo' + claveFuentes(), i18n.t('¡CAMPO NULO!'), i18n.t('pero V = {v}', { v: txtPot(L.v) })); RETOS_ESCENA.hecho('nulo'); }
    }
}

// ═════════ MODO 2 · POTENCIAL Y ENERGÍA ═════════
// Punto B (la nave o la carga de prueba) y punto A, en pantalla
function puntoB() { return S.campo === 'g' ? aPantalla(S.nave.X, S.nave.Y) : [S.qp.x, S.qp.y]; }
function puntoA() { return S.campo === 'g' ? aPantalla(A_G[0], A_G[1]) : [S.Ae.x, S.Ae.y]; }
function lecturaEn(x, y) { const C = campoActual(), [ex, ey, v] = C.Pl.f(x, y); return { v, mod: Math.hypot(ex, ey), ex, ey }; }
// W que haces tú = m·ΔV (1 kg, en MJ) o q·ΔV (+1 nC, en μJ)
function trabajo(vA, vB) { return S.campo === 'g' ? vB - vA : (vB - vA) * 1e-3; }
const txtW = (w) => S.campo === 'g' ? f1(w, 1) + ' MJ' : f1(w, Math.abs(w) < 1 ? 2 : 1) + ' μJ';
function caminos() {
    const [ax, ay] = puntoA(), [bx, by] = puntoB(), d = Math.hypot(bx - ax, by - ay), h = Math.max(130, 0.42 * d + 50);
    const arriba = Math.min(ay, by) - h > 26, s = arriba ? -1 : 1;
    const c1 = (u) => { const v = 1 - u, p1 = [ax + (bx - ax) * 0.1, ay + s * h], p2 = [bx - (bx - ax) * 0.1, by + s * h]; return [v * v * v * ax + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * bx, v * v * v * ay + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * by]; };
    const nx = -(by - ay) / (d || 1), ny = (bx - ax) / (d || 1), o = -s * Math.max(90, 0.22 * d), cm = [(ax + bx) / 2 + nx * o * Math.sign(ny || 1), (ay + by) / 2 + Math.abs(ny) * o * (s < 0 ? -1 : 1) * -1];
    const c2 = (u) => { const v = 1 - u; return [v * v * ax + 2 * v * u * cm[0] + u * u * bx, v * v * ay + 2 * v * u * cm[1] + u * u * by]; };
    return [c1, c2];
}
function compararCaminos() {
    if (S.modo !== 'potencial') return;
    const [bx, by] = puntoB(), [ax, ay] = puntoA();
    if (Math.hypot(bx - ax, by - ay) < 30) { anunciar({ tag: 'cerca-' + Date.now(), txt: i18n.t('Aleja B de A para comparar los caminos.') }); return; }
    S.caminos = { u: 0, fin: false, clave: claveCaminos() };
    quitarSello();
    if (TIEMPO.pausa && TIEMPO.ui) TIEMPO.ui.pausar(false);
    actualizarUI();
}
const claveCaminos = () => puntoB().map(Math.round).join(',') + puntoA().map(Math.round).join(',') + claveFuentes();
function avanzarPotencial(dt) {
    const c = S.caminos;
    if (c && c.clave !== claveCaminos()) S.caminos = null;
    else if (c && !c.fin) {
        c.u = Math.min(2, c.u + dtDelFotograma(dt, 1 / 60) / 2.2);
        if (c.u >= 2) { c.fin = true; ponerSello('caminos' + c.clave, i18n.t('¡MISMO TRABAJO!'), i18n.t('el camino no importa')); RETOS_ESCENA.hecho('caminos'); }
    }
    if (S.campo === 'g' && !S.arrastra) {
        const L = lecturaEn(...puntoB());
        if (L.mod < 0.004 && Math.abs(S.nave.Y) < 3) { ponerSello('neutro', i18n.t('¡PUNTO NEUTRO!'), i18n.t('g = 0, pero V = −1,28 MJ/kg')); RETOS_ESCENA.hecho('neutro'); }
    }
}
function dibujarPotencial(m) {
    const C = campoActual(), grav = S.campo === 'g', [bx, by] = puntoB(), [ax, ay] = puntoA(), LB = lecturaEn(bx, by), LA = lecturaEn(ax, ay);
    if (S.mapaPot) { fondoPlano(0.25); capa('mapa', CACHE.clave, SW, SH, (ctx) => { ctx.imageSmoothingEnabled = true; ctx.drawImage(mapaDe(C), 0, 0, SW, SH); }); }
    else fondoPlano(0.9);
    if (S.lineas2) dibujarLineas(lineasDe(C), CO.LIN, 0.5, 1.5);
    if (S.equi2) dibujarEqui(C, false);
    // recta del corte (la de la gráfica)
    const yCorte = grav ? TL.y : by;
    forma(`M0 ${yCorte}H${SW}`, { s: '#ffffff', sw: 1.2, dash: [3, 6], op: 0.5 });
    if (!m) { if (grav) rotuloEsc(300, yCorte + 10, i18n.t('recta de la gráfica'), 'start', 0.9); else if (bx > SW / 2) rotuloEsc(20, yCorte + 8, i18n.t('recta de la gráfica'), 'start', 0.9); else rotuloEsc(SW - 14, yCorte + 8, i18n.t('recta de la gráfica'), 'end', 0.9); }
    // rótulos de los niveles
    if (S.equi2 && !m) {
        if (grav) {
            const ua = -2.3, ca = Math.cos(ua), sa = Math.sin(ua);
            let ult = null;
            [-10, -5, -3, -2].forEach(n => { const r = -DATOS.GMt / n, [x, y] = aPantalla(r * ca, r * sa); if (x < 20 || y < 20) return; chipC(x, y, f1(n, 0), CO.EQ, 15); ult = [x, y]; });
            if (ult) T(ult[0] + 26, ult[1] + 6, 'MJ/kg', { fs: 15, w: 700, c: CO.EQ, sys: true, borde: '#06111c', bw: 3 });
        } else { evitarEqui = [[bx, by, 60], [ax, ay, 40]]; dibujarEqui(C, true, true); }
    }
    // caminos de A a B
    const cam = S.caminos;
    if (cam) {
        const [c1, c2] = caminos(), pts1 = [], pts2 = [];
        for (let i = 0; i <= 60; i++) { pts1.push(c1(i / 60)); pts2.push(c2(i / 60)); }
        const u1 = Math.min(1, cam.u), u2 = limita(cam.u - 1, 0, 1);
        polilinea(pts1, { s: '#ffffff', sw: 2.6, dash: [9, 7], op: 0.5 });
        polilinea(pts1.slice(0, Math.round(u1 * 60) + 1), { s: '#ffffff', sw: 3, op: 0.95 });
        if (cam.u > 1) { polilinea(pts2, { s: CO.cyan, sw: 2.6, dash: [9, 7], op: 0.5 }); polilinea(pts2.slice(0, Math.round(u2 * 60) + 1), { s: CO.cyan, sw: 3.4, op: 1 }); }
        const pm = cam.u <= 1 ? c1(u1) : c2(u2), Lm = lecturaEn(pm[0], pm[1]);
        if (!cam.fin) { if (grav) masaPruebaD(pm[0], pm[1]); else cargaPruebaD(pm[0], pm[1]); }
        if (!m) {
            const W1 = trabajo(LA.v, cam.u <= 1 ? Lm.v : LB.v), W2 = cam.u > 1 ? trabajo(LA.v, Lm.v) : null, q1 = c1(0.5), q2 = c2(0.5);
            llamada(limita(q1[0], 130, SW - 130), limita(q1[1] - 4, 24, SH - 24), i18n.t('camino 1 · W = {w}', { w: txtW(W1) }), '#ffffff', 'middle');
            if (W2 != null) llamada(limita(q2[0], 130, SW - 130), limita(q2[1] + 4, 24, SH - 24), i18n.t('camino 2 · W = {w}', { w: txtW(W2) }), CO.cyan, 'middle');
        }
    }
    // astros o cargas
    if (grav) {
        const rT = 3 * DATOS.Rt * TL.px, rL = 3 * DATOS.Rl * TL.px;
        tierraD(TL.xT, TL.y, rT); lunaD(TL.xL, TL.y, rL);
        if (!m) { chipC(TL.xT, TL.y + rT + 22, i18n.t('Tierra'), CO.txt); chipC(TL.xL, TL.y + rL + 22, i18n.t('Luna'), CO.txt); }
        const xn = aPantalla(R_NEUTRO, 0)[0], x1 = aPantalla(DATOS.L1, 0)[0];
        forma(E(xn, TL.y, 24, 24), { s: '#ffffff', sw: 1.5, dash: [3, 4], op: 0.7 });
        forma(`M${x1} ${TL.y - 7}V${TL.y + 7}`, { s: '#c9d6e2', sw: 2 });
        if (!m) T(x1, TL.y + 24, 'L1', { fs: 15, w: 700, a: 'middle', c: '#c9d6e2', sys: true, borde: '#06111c', bw: 3 });
    } else dibujarFuentes(typeof S.foco === 'number' ? S.foco : -1);
    // A y B
    disco(ax, ay, 5, '#ffffff', 1, INK, 2);
    if (!m) chipC(ax + (grav ? -4 : 0), ay - 22, 'A', '#ffffff');
    if (grav) {
        const g = Math.hypot(LB.ex, LB.ey), ang = g > 1e-4 ? Math.atan2(-LB.ey, -LB.ex) : 0;
        naveD(bx, by, ang, S.arrastra === 'nave' ? 0.7 : 0, { sel: S.foco === 'nave' });
    } else { cargaPruebaD(bx, by); if (S.foco === 'qp') forma(E(bx, by, 18, 18), { s: CO.cyan, sw: 2, dash: [5, 5] }); }
    if (!m) chipC(bx + 2, by - 30, 'B', '#ffffff');
    if (m) return;
    // cabeza de lectura
    const evitar = grav ? [[TL.xT, TL.y, 60], [TL.xL, TL.y, 40], [ax, ay, 40]] : FS().map(s => [s.x, s.y, radioCarga(s.v) + 46]).concat([[ax, ay, 40]]);
    evitar.push([SW - 140, SH - 70, 120]);
    const [cx, cy] = colocarCabeza(bx, by, 260, 98, evitar);
    forma(`M${bx} ${by}L${limita(bx, cx, cx + 260)} ${limita(by, cy, cy + 68)}`, { s: CO.headEdge, sw: 1.5, op: 0.9 });
    const val = 'V = ' + txtPot(LB.v), sub = grav ? 'g = ' + f1(LB.mod, LB.mod < 1 ? 2 : 1) + ' N/kg' : 'E = ' + sig3(LB.mod) + ' N/C';
    cabezaLect(cx, cy, 260, val, sub, grav && Math.abs(S.nave.X - R_NEUTRO) < 4 && Math.abs(S.nave.Y) < 3 ? i18n.t('aquí g = 0, pero V ≠ 0') : '', '#ffffff');
    if (S.mapaPot) leyendaPot(SW - 250, SH - 64, 220, grav);
    rotuloEsc(22, SH - 50, grav ? i18n.t('distancias a escala · Tierra y Luna ×3') : i18n.t('V = 0 muy lejos de todas las cargas'));
    if (haySello()) selloPapel(300, 404, S.selloTxt[0], S.selloTxt[1], S.selloT0);
}
// Mover la nave (en km reales) o la carga de prueba
function fijarNave(X, Y) {
    let r = Math.hypot(X, Y);
    if (r < DATOS.Rt) { const k = DATOS.Rt / (r || 1); X = r ? X * k : DATOS.Rt; Y *= r ? k : 0; r = DATOS.Rt; }
    const dl = Math.hypot(X - DATOS.D, Y), rl = 3 * DATOS.Rl + 3;
    if (dl < rl) { const k = rl / (dl || 1); X = DATOS.D + (X - DATOS.D) * k; Y = Y * k; }
    const [x, y] = aPantalla(X, Y);
    if (x < 10 || x > SW - 10 || y < 10 || y > SH - 10) { const [xx, yy] = aFisica(limita(x, 10, SW - 10), limita(y, 10, SH - 10)); X = xx; Y = yy; }
    S.nave = { X, Y };
    uiPotencial();
}
function fijarQp(x, y) {
    x = limita(x, 10, SW - 10); y = limita(y, 10, SH - 10);
    for (const s of FS()) { const r = radioCarga(s.v) + 10, d = Math.hypot(x - s.x, y - s.y); if (d < r) { x = s.x + (x - s.x) / (d || 1) * r; y = s.y + (y - s.y) / (d || 1) * r; } }
    S.qp = { x, y };
    uiPotencial();
}

// ═════════ MODO 3 · LANZAR EN EL CAMPO ═════════
const PART = () => PARTICULAS[S.part];
function vuelo() {
    const P = PART(), v0 = S.vel, tL = TUBO.L / v0, tT = (TUBO.L + TUBO.Lp) / v0, hd = TUBO.d / 2;
    // E apunta hacia abajo (de la placa + a la −): la fuerza hacia arriba es −q·e·E. aU > 0: hacia la placa +
    const aU = -aceleracion(P, S.tension);
    let tChoque = null;
    if (Math.abs(aU) > 0) { const tc = Math.sqrt(2 * hd / Math.abs(aU)); if (tc < tL) tChoque = tc; }
    const vyL = aU * tL, yL = 0.5 * aU * tL * tL, yP = yL + vyL * (TUBO.Lp / v0);
    return { P, aU, v0, tL, tT, tChoque, vyL, yL, yP, fuera: !tChoque && Math.abs(yP) > 0.0493 };
}
function posVuelo(V, t) {     // x (m desde la entrada de las placas), y (m, hacia arriba), vy
    if (t <= V.tL) return [V.v0 * t, 0.5 * V.aU * t * t, V.aU * t];
    return [TUBO.L + V.v0 * (t - V.tL), V.yL + V.vyL * (t - V.tL), V.vyL];
}
const aPx = (xm, ym) => [TB.x0 + xm * 100 * TB.pxc, TB.yc - ym * 100 * TB.pxc];
function disparar() {
    if (S.modo !== 'lanzar') return;
    const V = vuelo();
    S.disparo = { t: 0, V, fin: '', tEsc: V.tT / 2.6, rastro: [] };
    quitarSello();
    if (TIEMPO.pausa && TIEMPO.ui) TIEMPO.ui.pausar(false);
    anunciar({ tag: 'disparo-' + Date.now(), txt: i18n.t('Disparo.') });
    actualizarUI();
}
function avanzarLanzar(dt) {
    const D = S.disparo; if (!D || D.fin) return;
    const V = D.V, dts = dtDelFotograma(dt, 1 / 60) * D.tEsc, paso = V.tT / 20;
    const tFin = V.tChoque != null ? V.tChoque : V.tT;
    const t0 = D.t; D.t = Math.min(tFin, D.t + dts);
    for (let k = Math.ceil(t0 / paso + 1e-9); k * paso <= D.t + 1e-15; k++) D.rastro.push(posVuelo(V, k * paso));
    if (D.t >= tFin) {
        D.fin = V.tChoque != null ? 'placa' : V.fuera ? 'fuera' : 'pantalla';
        const [, y] = posVuelo(V, tFin);
        if (D.fin === 'pantalla') { S.impactos.push({ y, col: V.P.col }); if (S.impactos.length > 6) S.impactos.shift(); }
        if (D.fin === 'placa') { ponerSello('placa' + S.part + S.tension + S.vel, i18n.t('¡CHOCA CON LA PLACA!'), V.aU > 0 ? i18n.t('la de arriba, la +') : i18n.t('la de abajo, la −')); RETOS_ESCENA.hecho('choca'); }
        else if (D.fin === 'pantalla' && S.tension > 0) ponerSello('par' + S.part, i18n.t('¡PARÁBOLA!'), i18n.t('como un tiro horizontal'));
        if (D.fin === 'pantalla' && S.part === 'proton') RETOS_ESCENA.hecho('proton');
        uiLanzar();
        anunciar({ tag: 'fin3-' + Date.now(), txt: D.fin === 'placa' ? i18n.t('Choca con una placa.') : D.fin === 'fuera' ? i18n.t('Se sale de la pantalla.') : i18n.t('Llega a la pantalla a {y} cm del centro.', { y: f1(Math.abs(y) * 100, 1) }) });
    }
}
function dibujarLanzar(m) {
    const D = S.disparo, P = PART(), V = D ? D.V : vuelo();
    tuboFondo(S.tension, S.lineas3);
    // impactos anteriores en la pantalla
    S.impactos.forEach((o, i) => { const y = aPx(0, o.y)[1]; disco(TB.xs + 9, y, 3.2, '#bfffe0', 0.25 + 0.1 * i); });
    // eje sin desviar
    forma(`M168 ${TB.yc}H${TB.xs}`, { s: '#dcebf6', sw: 1.4, dash: [4, 6], op: 0.5 });
    if (D) {
        const tFin = V.tChoque != null ? V.tChoque : V.tT, pts = [[168, TB.yc]];
        for (let i = 0; i <= 120; i++) { const t = Math.min(D.t, tFin * i / 120); pts.push(aPx(...posVuelo(V, t).slice(0, 2))); if (t >= D.t) break; }
        polilinea(pts, { s: INK, sw: 6, op: 0.5 });
        polilinea(pts, { s: CO.CAMPO, sw: 3.2 });
        D.rastro.forEach(([xm, ym]) => { const [x, y] = aPx(xm, ym); disco(x, y, 3.4, CO.CAMPO, 0.85, INK, 1); });
        const [xm, ym] = posVuelo(V, D.t), [x, y] = aPx(xm, ym);
        if (!D.fin || D.fin === 'placa') {
            if (S.vectores && xm < TUBO.L && S.tension > 0) {
                vector(x, y, 0, 46, CO.CAMPO, 3.2, 60, m ? null : [['E']]);
                vector(x, y, 0, V.aU > 0 ? -54 : 54, CO.F, 4, 60, m ? null : [['F']]);
            }
            circ_(x, y, 16, { f: P.q < 0 ? 'g:haloN' : 'g:haloP' });
            circ_(x, y, P.q === 2 ? 10 : 8.5, { f: P.q < 0 ? 'g:neg' : 'g:pos', s: INK, sw: 2 });
            forma(`M${x - 3.6} ${y}H${x + 3.6}` + (P.q > 0 ? `M${x} ${y - 3.6}V${y + 3.6}` : ''), { s: '#fff', sw: 2, lc: 'round' });
            if (D.fin === 'placa') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; forma(`M${x + 8 * Math.cos(a)} ${y + 8 * Math.sin(a)}L${x + 16 * Math.cos(a)} ${y + 16 * Math.sin(a)}`, { s: CO.cam, sw: 2.2, lc: 'round' }); } }
        }
        if (D.fin === 'pantalla') {
            const [sx, sy] = aPx(TUBO.L + TUBO.Lp, V.yP);
            circ_(TB.xs + 9, sy, 26, { f: 'g:brillo' }); disco(TB.xs + 9, sy, 4, '#eafff3');
            forma(`M${TB.xs - 14} ${TB.yc}V${sy}`, { s: CO.cam, sw: 2.2 });
            if (!m) chipC(TB.xs - 60, (TB.yc + sy) / 2, f1(Math.abs(V.yP) * 100, 1) + ' cm', CO.cam);
            void sx;
        }
        if (!m && S.vectores && S.tension > 0 && xm < TUBO.L && !D.fin) llamada(limita(x - 120, 20, 600), TB.yS - 48, V.aU > 0 ? i18n.t('F hacia la placa +, al revés que E') : i18n.t('F hacia la placa −, como E'), CO.F);
    } else {
        // en espera: la partícula en la boca del cañón
        circ_(176, TB.yc, 14, { f: P.q < 0 ? 'g:haloN' : 'g:haloP' });
        circ_(176, TB.yc, 7.5, { f: P.q < 0 ? 'g:neg' : 'g:pos', s: INK, sw: 1.8 });
        if (!m) llamada(260, TB.yc + 26, i18n.t('pulsa «Disparar»'), CO.claro);
    }
    if (m) return;
    T(TB.xs + 9, TB.yc - 160, i18n.t('pantalla'), { fs: 15, a: 'middle', c: CO.mut, sys: true });
    T(110, TB.yc + 54, i18n.t('cañón'), { fs: 15, a: 'middle', c: CO.mut, sys: true });
    if (S.conG) recuadroG(560, 444, D ? limita(D.t / (V.tChoque || V.tT), 0, 1) : 1);
    escalaD(40, 512, TB.pxc * 2, '2 cm');
    if (haySello()) selloPapel(170, 412, S.selloTxt[0], S.selloTxt[1], S.selloT0);
}

// ═════════ AVANCE Y REINICIO ═════════
function avanzar() {
    const dt = Math.min(deltaTime || 16.7, 50) / 1000;
    S.t += dt;
    if (S.modo === 'mapa') avanzarMapa(dt); else if (S.modo === 'potencial') avanzarPotencial(dt); else avanzarLanzar(dt);
}
function reiniciar() {
    if (S.modo === 'mapa') {
        S.fuentes[S.campo] = copia(S.campo === 'e' ? PRESETS_E.opuestas : PRESETS_G.tierra); S.preset[S.campo] = S.campo === 'e' ? 'opuestas' : 'tierra';
        S.sonda = { e: { x: 470, y: 440 }, g: { x: 300 + 6.771 * PXMM * Math.cos(-0.5), y: 270 + 6.771 * PXMM * Math.sin(-0.5) } };
        Object.assign(S, { lineas: true, rejilla: true, equi: false, prueba: null, foco: null }); S.selF[S.campo] = 0;
    } else if (S.modo === 'potencial') {
        Object.assign(S, { nave: { X: R_NEUTRO, Y: 0 }, qp: { x: 560, y: 150 }, mapaPot: true, equi2: true, lineas2: false, caminos: null });
    } else Object.assign(S, { tension: 200, vel: PART().vRef, lineas3: true, vectores: true, conG: true, disparo: null, impactos: [] });
    S.zoom = null; colocarZoom(); quitarSello();
    actualizarUI();
    anunciar({ tag: 'reinicio-' + Date.now(), txt: i18n.t('Vuelta al principio.') });
}

// ═════════ PANEL DE ESTADO ═════════
const eqE = (q, r, E) => `E = 8,99·10⁹ · ${f1(Math.abs(q), 0)}·10⁻⁹ / ${f1(r, 4)}² = ${sig3(E)} N/C`;
function estadoPanel() { return S.modo === 'mapa' ? estadoMapa() : S.modo === 'potencial' ? estadoPotencial() : estadoLanzar(); }
function estadoMapa() {
    const L = sondaLectura(), e = S.campo === 'e', n = FS().length, Pr = S.prueba;
    const tag2 = (e ? i18n.t('eléctrico') : i18n.t('gravitatorio')) + ' · ' + (e ? i18n.t(n === 1 ? '1 carga' : '{n} cargas', { n }) : i18n.t(n === 1 ? '1 masa' : '{n} masas', { n }));
    const i0 = L.comps.reduce((b, c, i) => c.mod > L.comps[b].mod ? i : b, 0), c0 = L.comps[i0], s0 = FS()[i0];
    const eq1 = e ? eqE(s0.v, c0.r, c0.mod) : `g = 6,67·10⁻¹¹ · ${cien(s0.v * DATOS.Mt, 2)} / (${cien(c0.r * 1e6, 2)})² = ${f1(c0.mod, 2)} N/kg`;
    const U = e ? 'E' : 'g', eq = n > 1 ? [U + ' = ' + FS().map((s, i) => U + '₁₂₃₄'[i]).join(' + ') + i18n.t(' (como vectores)'), U + '₁₂₃₄'[i0] + eq1.slice(1)] : [e ? 'E = k · q / r²' : 'g = G · M / r²', eq1];
    if (Pr && Pr.fin) return { k: 'prueba-fin' + Pr.fin, tag: i18n.t(Pr.sep > 14 ? 'NO SIGUE LA LÍNEA' : 'SIGUE LA LÍNEA'), col: CO.cam, tag2,
        msg: Pr.sep > 14 ? i18n.t('La línea de campo dice hacia dónde empuja el campo en cada punto, no por dónde va {la}. La fuerza cambia su velocidad, no su posición: en cuanto se mueve, la inercia la saca de la línea.', { la: i18n.t(e ? 'la carga' : 'la masa') })
            : i18n.t('Con una sola fuente, la línea es recta y {la}, que sale del reposo, la sigue. Con dos o más fuentes las líneas se curvan: prueba otra vez.', { la: i18n.t(e ? 'la carga' : 'la masa') }), eq: e ? ['F = q · E', i18n.t('a = F / m: cambia la velocidad')] : ['F = m · g', i18n.t('a = g: cambia la velocidad')] };
    if (Pr) return { k: 'prueba', tag: i18n.t(e ? 'CARGA SOLTADA' : 'MASA SOLTADA'), col: '#ff8fe8', tag2,
        msg: i18n.t('Sale del reposo en el punto de medida. ¿Seguirá la línea de campo blanca? Mira el camino rosa.'), eq: e ? ['F = q · E', i18n.t('la fuerza tiene la dirección de E')] : ['F = m · g', i18n.t('la fuerza tiene la dirección de g')] };
    if (!e && n === 1 && s0.v === 1 && Math.abs(c0.r - DATOS.rEEI) < 0.15) return { k: 'eei', tag: i18n.t('EN LA EEI'), col: CO.cam, tag2,
        msg: i18n.t('A 400 km de altura la gravedad vale 8,7 N/kg: el 89 % que en el suelo. Los astronautas flotan porque caen sin parar alrededor de la Tierra (caída libre), no porque no haya gravedad.'), eq: ['g = G · M / r²', `g = 6,67·10⁻¹¹ · 5,97·10²⁴ / (6,771·10⁶)² = ${f1(L.mod, 1)} N/kg`] };
    const suma = L.comps.reduce((a, c) => a + c.mod, 0);
    if (n >= 2 && L.mod < 0.03 * suma) return { k: 'nulo', tag: i18n.t('CAMPO NULO'), col: CO.cam, tag2,
        msg: i18n.t('Aquí los campos de las fuentes son iguales y opuestos: se anulan. El potencial no se anula: vale {v}. Campo nulo no quiere decir potencial nulo.', { v: txtPot(L.v) }), eq: [e ? 'E = E₁ + E₂ = 0' : 'g = g₁ + g₂ = 0', 'V = ' + txtPot(L.v)] };
    if (n === 1) return { k: 'una' + S.campo, tag: i18n.t(e ? 'UNA CARGA' : 'UNA MASA'), col: CO.cam, tag2,
        msg: e ? (s0.v > 0 ? i18n.t('Las líneas salen de la carga positiva en todas direcciones. El campo está en todo el espacio, no solo sobre las líneas: aleja la sonda y verás que baja con el cuadrado de la distancia.') : i18n.t('Las líneas llegan a la carga negativa desde todas direcciones. El campo baja con el cuadrado de la distancia: al doble de distancia, la cuarta parte.'))
            : i18n.t('Todas las líneas entran: la gravedad solo atrae. El campo está en todo el espacio y baja con el cuadrado de la distancia al centro.'), eq };
    return { k: 'super' + S.campo, tag: i18n.t('SUPERPOSICIÓN'), col: CO.cam, tag2,
        msg: e ? i18n.t('Cada carga crea su campo en todo el espacio, haya algo allí o no. En el punto de medida, los campos de todas se suman como vectores.')
            : i18n.t('Cada masa crea su campo en todo el espacio. En el punto de medida, los campos se suman como vectores. Todas las líneas entran: la gravedad solo atrae.'), eq };
}
function estadoPotencial() {
    const grav = S.campo === 'g', [bx, by] = puntoB(), [ax, ay] = puntoA(), LB = lecturaEn(bx, by), LA = lecturaEn(ax, ay), cam = S.caminos;
    const tag2 = grav ? i18n.t('1 kg · gravitatorio') : i18n.t('+1 nC · eléctrico');
    const W = trabajo(LA.v, LB.v);
    if (cam && cam.fin) return { k: 'mismo', tag: i18n.t('MISMO TRABAJO'), col: CO.cam, tag2,
        msg: grav ? i18n.t('Llevar 1 kg de A a B cuesta lo mismo por cualquier camino: solo cuenta la diferencia de potencial entre el principio y el final. El trabajo que haces tú es {w}; el de la gravedad, el mismo con signo contrario.', { w: txtW(W) })
            : i18n.t('Llevar +1 nC de A a B cuesta lo mismo por cualquier camino: solo cuenta la diferencia de potencial. El trabajo que haces tú es {w}; el del campo, el mismo con signo contrario.', { w: txtW(W) }),
        eq: [grav ? 'W = m · (V_B − V_A)' : 'W = q · (V_B − V_A)', grav ? `W = 1 · (${f1(LB.v, 2)} − (${f1(LA.v, 1)})) = ${txtW(W)}` : `W = 10⁻⁹ · (${miles(LB.v)} − (${miles(LA.v)})) = ${txtW(W)}`] };
    if (cam) return { k: 'caminos', tag: i18n.t('DOS CAMINOS'), col: '#9ec9ff', tag2, msg: i18n.t('Primero por el camino 1, luego por el 2. Mira cuánto trabajo hace falta en cada uno.'), eq: [grav ? 'W = m · ΔV' : 'W = q · ΔV', i18n.t('¿Saldrá distinto?')] };
    if (grav && Math.abs(S.nave.X - R_NEUTRO) < 4 && Math.abs(S.nave.Y) < 3) return { k: 'neutro', tag: i18n.t('PUNTO NEUTRO'), col: CO.cam, tag2,
        msg: i18n.t('Aquí g = 0: la Tierra y la Luna tiran igual en sentidos opuestos. Pero el potencial no es cero: V = −1,28 MJ/kg. No es el punto de Lagrange L1 (unos 326 000 km): ese tiene en cuenta que la Luna gira.'),
        eq: ['g = G·Mₜ/r₁² − G·Mₗ/r₂² = 0', 'V = −G·Mₜ/r₁ − G·Mₗ/r₂ = −1,28 MJ/kg'] };
    const r = Math.hypot(S.nave.X, S.nave.Y);
    if (grav && Math.abs(r - DATOS.rEEI) < 0.2) return { k: 'eei2', tag: i18n.t('EN LA EEI'), col: CO.cam, tag2,
        msg: i18n.t('En la estación espacial g = 8,7 N/kg: hay gravedad. Los astronautas flotan porque están en caída libre alrededor de la Tierra.'), eq: ['V = −G · M / r', `V = −398,6 / 6,771 = ${f1(LB.v, 1)} MJ/kg`] };
    if (grav) return { k: 'pozo', tag: i18n.t('POZO DE POTENCIAL'), col: CO.cam, tag2,
        msg: i18n.t('El potencial es negativo en todas partes y vale 0 muy lejos de todo (V = 0 en el infinito). Cuanto más cerca de la Tierra, más hondo: hay que dar energía para salir del pozo.'),
        eq: ['V = −G·Mₜ/r₁ − G·Mₗ/r₂', `V_B = ${f1(LB.v, 2)} MJ/kg · V_A = ${f1(LA.v, 1)} MJ/kg`] };
    if (Math.abs(LB.v) < 6 && FS().some(s => s.v > 0) && FS().some(s => s.v < 0)) return { k: 'v0', tag: i18n.t('V = 0, PERO E ≠ 0'), col: CO.cam, tag2,
        msg: i18n.t('Aquí el potencial vale 0, pero el campo no: E = {e} N/C. El cero del potencial es solo una referencia (muy lejos de todas las cargas).', { e: sig3(LB.mod) }), eq: ['V = k·q₁/r₁ + k·q₂/r₂ = 0', 'E = ' + sig3(LB.mod) + ' N/C'] };
    return { k: 'mapaE', tag: i18n.t('MAPA DEL POTENCIAL'), col: CO.cam, tag2,
        msg: i18n.t('Cerca de una carga + el potencial sube; cerca de una −, baja. V = 0 muy lejos de todas las cargas. Una carga + que se suelta va hacia potenciales más bajos.'),
        eq: ['V = k·q₁/r₁ + k·q₂/r₂ + …', `V_B = ${miles(LB.v)} V · V_A = ${miles(LA.v)} V`] };
}
function estadoLanzar() {
    const D = S.disparo, V = D ? D.V : vuelo(), P = V.P, nom = i18n.t(P.nombre), tag2 = nom.toLowerCase() + ' · ' + S.tension + ' V · 4 cm';
    const Eu = S.tension / TUBO.d, eq = ['E = ΔV / d = ' + S.tension + ' V / 0,04 m = ' + miles(Eu) + ' N/C', 'a = q · E / m = ' + cien(Math.abs(V.aU), 1) + ' m/s²'];
    const peso = P.m * DATOS.g0 / (Math.abs(P.q) * DATOS.e * Math.max(Eu, 1e-9)), veces = cien(1 / peso, 0);
    const la = S.part === 'electron' ? 'el electrón' : S.part === 'proton' ? 'el protón' : 'la partícula α';
    if (S.tension === 0) return { k: 'cero', tag: i18n.t('SIN CAMPO'), col: '#9ec9ff', tag2, msg: i18n.t('Sin tensión entre las placas no hay campo: {la} sigue en línea recta hasta el centro de la pantalla. Su peso no se nota en un viaje tan corto.', { la: i18n.t(la) }), eq: ['E = 0 N/C', i18n.t('movimiento rectilíneo y uniforme')] };
    if (D && D.fin === 'placa') return { k: 'placa', tag: i18n.t('CHOCA CON LA PLACA'), col: '#ff8a6a', tag2,
        msg: i18n.t('Con tanta aceleración, {la} se desvía 2 cm antes de salir de las placas y choca con la de {cual}. Baja la tensión o lánzala más deprisa.', { la: i18n.t(la), cual: i18n.t(V.aU > 0 ? 'arriba (+)' : 'abajo (−)') }), eq };
    if (D && D.fin === 'fuera') return { k: 'fuera', tag: i18n.t('SE SALE DE LA PANTALLA'), col: '#ff8a6a', tag2, msg: i18n.t('Sale de las placas, pero se ha desviado tanto que no llega a la pantalla. Prueba con menos tensión.'), eq };
    if (D && D.fin === 'pantalla') return { k: 'llega' + S.part, tag: i18n.t('LLEGA A LA PANTALLA'), col: CO.cam, tag2,
        msg: i18n.t('Entre las placas describe una parábola; fuera ya no hay campo y sigue en línea recta (MRU) con la velocidad que tenía al salir. Se desvía {a} cm dentro y {b} cm en la pantalla.', { a: f1(Math.abs(V.yL) * 100, 1), b: f1(Math.abs(V.yP) * 100, 1) }),
        eq: ['y = ½ · a · t² = ' + f1(Math.abs(V.yL) * 100, 2) + ' cm', 't = L / v₀ = ' + cien(V.tL, 2) + ' s'] };
    if (D && D.t > V.tL) return { k: 'recta', tag: i18n.t('EN LÍNEA RECTA'), col: '#9ec9ff', tag2, msg: i18n.t('Fuera de las placas no hay campo ni fuerza: {la} sigue en línea recta. Su velocidad vertical ya no cambia (mira la gráfica).', { la: i18n.t(la) }), eq };
    return { k: 'parabola' + S.part, tag: i18n.t('PARÁBOLA'), col: CO.cam, tag2,
        msg: S.part === 'electron' ? i18n.t('Entre las placas el campo es uniforme: la fuerza sobre el electrón es constante y apunta a la placa +, al revés que E, porque su carga es negativa. Su peso no cuenta: es {n} veces menor que esa fuerza.', { n: veces })
            : i18n.t('Entre las placas el campo es uniforme: la fuerza es constante y apunta hacia la placa −, como E, porque la carga es positiva. Mucho más pesado que el electrón, hay que lanzarlo mucho más despacio para que se note la desviación.'), eq };
}
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).split(' '), out = []; let l = '';
    for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (l && anchoT(prueba, o) > w) { out.push(l); l = p; } else l = prueba; }
    if (l) out.push(l);
    return out;
}
// Fórmulas con subíndices escritos como V_B: se dibujan con Tsub
function formula(x, y, q, o) {
    const trozos = []; q.split(/(_[A-Za-z0-9]+)/).forEach(t => { if (!t) return; if (t[0] === '_') trozos.push([t.slice(1), true]); else trozos.push([t]); });
    return Tsub(x, y, trozos, o);
}
const anchoFormula = (q, o) => anchoT(q.replace(/_/g, ''), o);
// Las fórmulas se escriben con coma decimal; en inglés llevan punto
const decIdioma = (q) => i18n.lang === 'en' ? q.replace(/(\d),(\d)/g, '$1.$2') : q;
function dibujarPanel() {
    const Pn = LAY.panel, m = LAY.movil, e = estadoPanel();
    if (e.k !== S.tag) { S.tag = e.k; S.tagT0 = millis(); anunciar({ tag: e.k, txt: e.tag + '. ' + e.msg }); }
    tarjetaE(Pn.x, Pn.y, Pn.w, Pn.h, m ? 22 : 24, THEME.panelBg);
    const px = Pn.x + (m ? 18 : 24), ancho_ = Pn.w - (m ? 36 : 48);
    let fsT = m ? 16 : 17; if (anchoT(e.tag, { fs: fsT, w: 700 }) + 34 > ancho_ * 0.7) fsT = m ? 13.5 : 15.5;
    const tw = anchoT(e.tag, { fs: fsT, w: 700 }) + 34, sal = salto(S.tagT0);
    grupo({ x: px + tw / 2, y: Pn.y + 37, s: sal }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -15, tw, 36, 18), { f: INK });
        forma(R(-tw / 2, -18, tw, 36, 18), { f: e.col, s: INK, sw: 2.5 });
        T(0, 6, e.tag, { fs: fsT, w: 700, a: 'middle', c: INK, fija: fsT < 15 });
    });
    if (e.tag2 && anchoT(e.tag2, { fs: 15, w: 600, sys: true }) < ancho_ - tw - 12) T(Pn.x + Pn.w - (m ? 18 : 24), Pn.y + 43, e.tag2, { fs: 15, w: 600, c: THEME.mut, a: 'end', sys: true });
    const fs = m ? 16 : 17.5, lead = m ? 22 : 24.5, maxL = m ? 6 : 5;
    let fsM = fs, leadM = lead, lin = partir(e.msg, ancho_, { fs: fsM, w: 500 });
    while (lin.length > maxL && fsM > 14.6) { fsM -= 0.7; leadM = fsM * 1.36; lin = partir(e.msg, ancho_, { fs: fsM, w: 500 }); }
    lin.forEach((l, i) => T(px, Pn.y + 84 + i * leadM, l, { fs: fsM, w: 500, c: THEME.text, fija: fsM < 15 }));
    const ly = Math.max(Pn.y + 84 + lin.length * leadM - 8, Pn.y + 84 + (m ? 4 : 3) * lead - 8);
    forma(`M${px} ${ly}H${Pn.x + Pn.w - (m ? 18 : 24)}`, { s: THEME.linea, sw: 1.4 });
    e.eq.forEach((q, i) => { q = decIdioma(q); let f = m ? 15.5 : 16.5; while (anchoFormula(q, { fs: f, w: 600 }) > ancho_ && f > 12) f -= 0.5; formula(px, ly + 28 + i * 27, q, { fs: f, w: 600, c: THEME.text, fija: f < 15 }); });
}
const PREGUNTAS = {
    mapae: ['¿Dónde se anula el campo? ¿Y el potencial?', 'Suelta la carga de prueba: ¿sigue la línea?', 'Enciende las equipotenciales: ¿con qué ángulo las cortan las líneas?'],
    mapag: ['En la estación espacial, ¿hay gravedad? Mídela.', '¿Por qué no hay masas negativas en la bandeja?', 'Con dos Tierras, ¿dónde se anula g? ¿Y V?'],
    potencialg: ['¿Por qué el potencial es siempre negativo?', 'En el punto neutro g = 0: ¿también V = 0?', '¿Cuánto trabajo cuesta subir 1 kg a la EEI?'],
    potenciale: ['¿Dónde vale 0 el potencial? ¿Y el campo allí?', '¿Cambia el trabajo si vas de A a B por otro camino?', 'Con +4 y −2, ¿cuántas líneas se escapan lejos? ¿Por qué?'],
    lanzar: ['¿Con qué tensión choca el electrón con una placa?', 'Con un protón, ¿hacia dónde se desvía? ¿Y cuánto?', 'Si doblas la velocidad, ¿cuánto se desvía?'],
};
function dibujarPiensa() {
    const Q = LAY.piensa, m = LAY.movil, qs = PREGUNTAS[S.modo === 'lanzar' ? 'lanzar' : S.modo + S.campo];
    tarjetaE(Q.x, Q.y, Q.w, Q.h, 20, THEME.piensaBg);
    T(Q.x + 22, Q.y + 29, i18n.t('Piensa y comprueba'), { fs: 17, w: 700, c: THEME.piensaTit });
    // letra a 15 px reales: si no caben, se aprieta el interlineado y, en último caso, se enseñan solo las preguntas que caben enteras
    let bloques = qs.map(q => partir(i18n.t(q), Q.w - 62, { fs: 15.5, sys: true }));
    const cabeN = (bs, p) => Q.y + 54 + (bs.reduce((a, b) => a + b.length, 0) - 1) * p + 2 * (bs.length - 1) <= Q.y + Q.h - 8;
    while (bloques.length > 1 && !cabeN(bloques, 17)) bloques = bloques.slice(0, -1);
    const nl = bloques.reduce((a, b) => a + b.length, 0);
    const paso = Math.max(17, Math.min(21, (Q.h - 62 - 2 * (bloques.length - 1)) / Math.max(1, nl - 1)));
    let yy = Q.y + 54;
    bloques.forEach((ls, i) => {
        numeroPiensa(Q.x + 32, yy - 5, i + 1);
        ls.forEach(l => { T(Q.x + 50, yy, l, { fs: 15.5, w: 500, c: THEME.text, sys: true }); yy += paso; });
        yy += 2;
    });
    void m;
}

// ═════════ PAPEL Y GRÁFICA (ampliables) ═════════
const CAPAS_GRAF = new Map();
function capaGrafica(x, y, w, h, clave0, pinta) {
    const pd = pixelDensity(), M = 8, clave = [clave0, w, h, temaActual(), pd, ESC_MOVIL].join('|');
    let c = CAPAS_GRAF.get(x + '|' + y);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil((w + 2 * M) * pd); cv.height = Math.ceil((h + 2 * M) * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, (M - x) * pd, (M - y) * pd);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS_GRAF.set(x + '|' + y, c);
        if (CAPAS_GRAF.size > 12) CAPAS_GRAF.delete(CAPAS_GRAF.keys().next().value);
    }
    drawingContext.drawImage(c.cv, x - M, y - M, w + 2 * M, h + 2 * M);
}
const numEje = (v) => { const r = +v.toFixed(3); return f1(r, Math.abs(r % 1) > 1e-9 ? (Math.abs(r * 10 % 1) > 1e-9 ? 2 : 1) : 0); };
// o = { tit, ud, ux, x0, x1, dx, y0, y1, dy, bandas: [[a, b, col, lab]], series: [{ pts, c, lab, w, disc, sinPunto }], cursor, puntos: [[x, v, etq]] }
function grafica(x, y, w, h, o, G) {
    const mv = LAY.movil && !G, L = x + (G ? 70 : 56), Rr = x + w - (G ? 24 : 16), Tp = y + (G ? 62 : mv ? 76 : 52), B = y + h - (G ? 34 : 26);
    const X = (t) => L + (t - o.x0) / (o.x1 - o.x0) * (Rr - L), Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    const fsE = G ? 15 : 13, fsL = G ? 16 : 14.5;
    const clave = [o.tit, o.ud, o.ux, o.x0, o.x1, o.dx, o.y0, o.y1, o.dy, G, (o.bandas || []).map(b => b.join()).join(';'), o.series.map(s => s.lab + s.c + (s.disc ? 'd' : '')).join(',')].join('|');
    capaGrafica(x, y, w, h, clave, () => {
        papel(x, y, w, h);
        T(x + (G ? 22 : 16), y + (G ? 30 : 24), o.tit, { fs: G ? 19 : 15, w: 700, c: THEME.paperInk });
        (o.bandas || []).forEach(([a, b, col, lab]) => {
            forma(R(X(a), Tp, X(b) - X(a), B - Tp, 0), { f: col, op: 0.24 });
            if (lab) T((X(a) + X(b)) / 2, Tp + 18, lab, { fs: G ? 15 : 14, w: 700, a: 'middle', c: THEME.paperInk, sys: true });
        });
        let rej = '';
        for (let t = o.x0; t <= o.x1 + 1e-9; t += o.dx) rej += `M${X(t)} ${Tp}V${B}`;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.abs(v) > 1e-9) rej += `M${L} ${Y(v)}H${Rr}`;
        forma(rej, { s: THEME.paperGrid, sw: 1 });
        if (o.y0 <= 0 && o.y1 >= 0) forma(`M${L} ${Y(0)}H${Rr}`, { s: THEME.ejePapel, sw: 1.8 });
        const xu = Rr - anchoT(o.ux, { fs: fsE, w: 700, sys: true }) - 16;
        for (let t = o.x0; t <= o.x1 + 1e-9; t += o.dx) if (t < o.x1 - 1e-9 && X(t) + 12 < xu) T(X(t), B + (G ? 21 : 17), numEje(t), { fs: fsE, a: 'middle', c: THEME.paperInk, sys: true });
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) T(L - 7, Y(v) + (G ? 5 : 4), numEje(v), { fs: fsE, a: 'end', c: THEME.paperInk, sys: true });
        T(Rr + 4, B + (G ? 21 : 17), o.ux, { fs: fsE, w: 700, a: 'end', c: THEME.paperInk, sys: true });
        formula(L + 2, Tp - (G ? 10 : 8), o.ud, { fs: fsE, w: 600, c: THEME.paperInk, sys: true });
        let lx = Rr - (G ? 50 : mv ? 0 : 34); const yl = Tp - (G ? 14 : mv ? 30 : 12);
        o.series.slice().reverse().forEach(se => {
            if (!se.lab) return;
            const ww = anchoT(se.lab, { fs: fsL, w: 700, sys: true }) + 28; lx -= ww;
            forma(`M${lx} ${yl}h18`, { s: se.c, sw: se.disc ? 2.4 : 4, dash: se.disc ? [5, 4] : null });
            T(lx + 22, yl + letraLegible(fsL) * 0.36, se.lab, { fs: fsL, w: 700, c: se.c, sys: true });
        });
    });
    recortar(R(L - 8, Tp - 10, Rr - L + 16, B - Tp + 18, 0), () => {
        o.series.forEach(se => {
            const p = se.pts; if (!p.length) return;
            let d = '';
            p.forEach((q, i) => { d += (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(limita(q[1], o.y0 - (o.y1 - o.y0), o.y1 + (o.y1 - o.y0))).toFixed(1); });
            if (!se.disc) forma(d, { s: INK, sw: 7, lj: 'round', op: 0.22 });
            forma(d, { s: se.c, sw: se.w || 3.6, lj: 'round', lc: 'round', dash: se.disc ? [7, 5] : null });
            const u = p[p.length - 1];
            if (!se.sinPunto) circ_(X(u[0]), Y(u[1]), G ? 7 : 5, { f: se.c, s: INK, sw: 2 });
        });
        (o.puntos || []).forEach(([t, v, etq]) => { circ_(X(t), Y(v), G ? 7 : 5.5, { f: '#ffffff', s: INK, sw: 2 }); if (etq) T(X(t) - 8, Y(v) - 12, etq, { fs: G ? 15 : 14.5, w: 700, a: 'end', c: THEME.paperInk, sys: true }); });
        (o.notas || []).forEach(([t, v, txt, col]) => T(X(t), Y(v), txt, { fs: G ? 15 : 14.5, w: 600, c: col || THEME.paperInk, sys: true }));
    });
    if (o.cursor != null && o.cursor >= o.x0 && o.cursor <= o.x1) forma(`M${X(o.cursor)} ${Tp - 4}V${B}`, { s: THEME.cursor, sw: 2.6 });
}
// Escala bonita para un eje: paso 1, 2 o 5 por una potencia de 10
function pasoBonito(rango, n = 5) { const p = Math.pow(10, Math.floor(Math.log10(rango / n))), r = rango / n / p; return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * p; }
function datosGrafica() {
    if (S.modo === 'mapa') return { tipo: 'suma' };
    if (S.modo === 'potencial') {
        if (S.campo === 'g') {
            const pts = []; for (let i = 0; i <= 240; i++) { const X = 6.6 + (382 - 6.6) * i / 240; pts.push([X, campoTL(X, 0)[2]]); }
            const r = S.nave.X;
            return { tit: i18n.t('Potencial en la recta Tierra-Luna'), ud: 'V (MJ/kg)', ux: 'x (10³ km)', x0: 0, x1: 400, dx: 100, y0: -8, y1: 0, dy: 2, cursor: r,
                series: [{ pts, c: THEME.gV, lab: 'V', sinPunto: true }], puntos: [[R_NEUTRO, campoTL(R_NEUTRO, 0)[2], i18n.t('punto neutro')]],
                notas: [[14, -7.3, i18n.t('↓ −62,6 en la superficie'), THEME.gV]] };
        }
        const y = S.qp.y, pts = [], fp = FS();
        let mn = 0, mx = 0;
        for (let i = 0; i <= 352; i++) { const x = i * 2.5, v = lecturaEn(x, y).v; pts.push([x / PXCM, v]); if (!fp.some(s => Math.hypot(x - s.x, y - s.y) < 30)) { mn = Math.min(mn, v); mx = Math.max(mx, v); } }
        const paso = pasoBonito(Math.max(200, mx - mn), 4), y0 = Math.floor(mn / paso) * paso, y1 = Math.ceil(mx / paso) * paso || paso;
        return { tit: i18n.t('Potencial en la recta de la gráfica'), ud: 'V (V)', ux: 'x (cm)', x0: 0, x1: 17.6, dx: 4, y0, y1, dy: paso, cursor: S.qp.x / PXCM,
            series: [{ pts, c: THEME.gV, lab: 'V', sinPunto: true }], puntos: [[S.qp.x / PXCM, lecturaEn(S.qp.x, y).v, '']] };
    }
    // Lanzar: velocidad vertical frente al tiempo
    const D = S.disparo, V = D ? D.V : vuelo(), tFin = V.tChoque != null ? V.tChoque : V.tT, ns = 1e9;
    const vyMax = Math.max(Math.abs(V.aU) * Math.min(V.tL, tFin), 1e-9), ex = S.tension > 0 ? Math.floor(Math.log10(vyMax)) : S.part === 'electron' ? 6 : 4, u = Math.pow(10, ex);
    const sg = V.aU >= 0 ? 1 : -1, x1 = pasoBonito(V.tT * ns, 5) * Math.ceil(V.tT * ns / pasoBonito(V.tT * ns, 5)), dyv = pasoBonito(vyMax / u * 1.15, 4), y1 = Math.max(dyv, Math.ceil(vyMax / u * 1.12 / dyv) * dyv);
    const vyT = (t) => sg * Math.abs(t <= V.tL ? V.aU * t : V.vyL) / u, disc = [], real = [];
    for (let i = 0; i <= 120; i++) { const t = V.tT * i / 120; if (t <= tFin) disc.push([t * ns, vyT(t)]); if (D && t <= D.t) real.push([t * ns, vyT(t)]); }
    if (D) real.push([D.t * ns, vyT(D.t)]);
    const sup = String(ex).split('').map(c => SUP[c]).join('');
    return { tit: i18n.t('Velocidad vertical: {p}', { p: i18n.t(S.part === 'electron' ? 'el electrón' : S.part === 'proton' ? 'el protón' : 'la partícula α') }), ud: `v_y (10${sup} m/s)`, ux: 't (ns)', x0: 0, x1, dx: pasoBonito(x1, 5), y0: sg < 0 ? -y1 : 0, y1: sg < 0 ? 0 : y1, dy: dyv,
        bandas: [[0, V.tL * ns, '#5ff0b8', i18n.t('entre las placas')], [V.tL * ns, x1, '#b9cfe2', i18n.t('fuera')]], cursor: D ? D.t * ns : null,
        series: [{ pts: disc, c: THEME.gDisc, lab: i18n.t('disparo'), disc: true, w: 2.4, sinPunto: true }, { pts: real, c: THEME.gCampo, lab: i18n.t(S.part === 'electron' ? 'el electrón' : 'la partícula') }] };
}
// «En la punto de medida: suma de vectores», dibujado en un marco de 434 × 246
function sumaVect(x, y, w, h) {
    papel(x, y, w, h);
    const s = Math.min(w / 434, h / 246), L = sondaLectura(), e = S.campo === 'e', ink = THEME.paperInk, cs = L.comps.slice(0, 4), U = e ? 'E' : 'g';
    grupo({ x: x + (w - 434 * s) / 2, y: y + (h - 246 * s) / 2, s }, () => {
        T(16, 25, i18n.t('En el punto de medida: suma de vectores'), { fs: 15, w: 700, c: ink });
        // cadena de vectores puestos uno tras otro, escalada para caber en 236 × 170
        const pts = [[0, 0]]; cs.forEach(c => { const u = pts[pts.length - 1]; pts.push([u[0] + c.ex, u[1] + c.ey]); });
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
        const k = Math.min(220 / (bw || 1), 150 / (bh || 1)), ox = 24 + (232 - bw * k) / 2 - Math.min(...xs) * k, oy = 52 + (160 - bh * k) / 2 - Math.min(...ys) * k;
        const P = (p) => [ox + p[0] * k, oy + p[1] * k];
        const colP = (i) => e ? (FS()[i].v > 0 ? THEME.pos : THEME.neg) : ['#1f6fc4', '#b5541f', '#56606b', '#6d28d9'][i];
        if (cs.length > 1) cs.forEach((c, i) => { const [a, b] = P(pts[i]), [cc, d] = P(pts[i + 1]); flecha(a, b, cc, d, colP(i), 3.2, 11); Tsub((a + cc) / 2 + 8, (b + d) / 2 + (d > b ? -6 : 16), [[U], ['₁₂₃₄'[i], true]], { fs: 16, w: 700, c: colP(i), fija: true }); });
        const [a0, b0] = P(pts[0]), [a1, b1] = P(pts[pts.length - 1]);
        flecha(a0, b0, a1, b1, THEME.gCampo, 4.4, 12);
        T((a0 + a1) / 2, (b0 + b1) / 2 - 10, cs.length > 1 ? U + ' = ' + cs.map((c, i) => U + '₁₂₃₄'[i]).join(' + ') : U, { fs: 15.5, w: 700, a: 'middle', c: THEME.gCampo });
        // las cifras
        const tx = 286; let ty = 64;
        cs.forEach((c, i) => { if (cs.length > 1) { Tsub(tx, ty, [[U], ['₁₂₃₄'[i], true], [' = ' + txtCampo(c.mod)]], { fs: 15, w: 700, c: colP(i), sys: true, fija: true }); ty += 24; } });
        T(tx, ty, U + ' = ' + txtCampo(L.mod), { fs: 15, w: 700, c: THEME.gCampo, sys: true }); ty += 26;
        const suma = cs.reduce((a, c) => a + c.mod, 0);
        if (cs.length > 1) partir(i18n.t('no {s}: se suman como vectores', { s: txtCampo(suma) }), 140, { fs: 15, sys: true }).forEach(l => { T(tx, ty, l, { fs: 15, c: ink, sys: true }); ty += 21; });
        else partir(i18n.t('una sola fuente: el campo apunta hacia ella o desde ella'), 140, { fs: 15, sys: true }).forEach(l => { T(tx, ty, l, { fs: 15, c: ink, sys: true }); ty += 21; });
    });
}
function pintarGrafica(z, o, G) { if (o.tipo === 'suma') sumaVect(z.x, z.y, z.w, z.h); else grafica(z.x, z.y, z.w, z.h, o, G); }
function dibujarGraficas() {
    const g = datosGrafica(), m = LAY.movil;
    pintarGrafica(LAY.graf, g, false);
    if (S.zoom && !m) {
        forma(`M0 ${SH}V24Q0 0 24 0H${SW - 24}Q${SW} 0 ${SW} 24V${SH}Z`, { f: THEME.panelBg });
        pintarGrafica({ x: 18, y: 18, w: SW - 36, h: SH - 36 }, g, true);
    }
}
function colocarZoom() {
    if (!LAY) return;
    const z = LAY.graf, m = LAY.movil, b = $('zoom-g1'), c = $('zoom-cerrar');
    if (!b) return;
    colocarSobreLienzo(b, { x: z.x + z.w - 40, y: z.y + 8, w: 28 }, CV_W, CV_H);
    b.setAttribute('aria-pressed', String(!!S.zoom));
    b.hidden = m;
    colocarSobreLienzo(c, { x: SW - 18 - 40, y: 26, w: 32 }, CV_W, CV_H);
    c.hidden = m || !S.zoom;
}
function ampliar() {
    S.zoom = S.zoom ? null : 'g1';
    colocarZoom();
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('Gráfica ampliada. Esc para volver.') : i18n.t('Gráfica de nuevo en su sitio.') });
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'application');
    cv.elt.setAttribute('tabindex', '0');
    cv.elt.setAttribute('aria-label', i18n.t('Plano del campo visto de frente. El mapa del campo: cargas o masas que se arrastran, líneas de campo y un punto de medida con la suma de vectores. Potencial y energía: mapa de color del potencial, equipotenciales y una nave o una carga que se lleva de A a B. Lanzar en el campo: un tubo de rayos catódicos con dos placas cargadas. Con el foco aquí, Tab elige un objeto y las flechas lo mueven. A la derecha, el panel de estado, el papel o la gráfica y tres preguntas.'));
    frameRate(60);
    iniciarSelectorTema();
    iniciarTransporte({ hueco: '#transporte', ritmos: [1, 0.5, 0.25] });
    iniciarEventos();
    cambiarModo('mapa', true);
    fitCanvas();
    aplicarUrl();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    const m = LAY.movil, E1 = LAY.esc, mundo = { mapa: dibujarMapa, potencial: dibujarPotencial, lanzar: dibujarLanzar }[S.modo];
    tarjetaE(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    if (!m) {
        if (!S.zoom) recortar(`M0 24A24 24 0 0 1 24 0H${SW - 24}A24 24 0 0 1 ${SW} 24V${SH}H0Z`, () => { KT = 1; mundo(false); rect_(0, 0, SW, SH, 0, { f: 'g:vineta' }); });
        forma(`M0 ${SH}H${SW}`, { s: THEME.cardEdge, sw: 1.5 });
    } else {
        recortar(R(0, 0, LAY.mundo.w, LAY.mundo.h, 22), () => {
            grupo({ s: MOV.s }, () => { KT = 1.9; mundo(true); KT = 1; });
            hudMovil();
        });
        tarjetaE(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    }
    dibujarPanel();
    dibujarGraficas();
    dibujarPiensa();
    cursorMano();
}
// En el móvil el plano se dibuja reducido: la lectura principal va aparte, a tamaño legible
function hudMovil() {
    const W = LAY.mundo.w, H = LAY.mundo.h;
    let txt = '';
    if (S.modo === 'mapa') { const L = sondaLectura(); txt = txtCampo(L.mod) + ' · V = ' + txtPot(L.v); }
    else if (S.modo === 'potencial') { const L = lecturaEn(...puntoB()); txt = 'V = ' + txtPot(L.v); }
    else if (S.disparo && S.disparo.fin === 'pantalla') txt = f1(Math.abs(S.disparo.V.yP) * 100, 1) + ' cm';
    if (txt) etiqueta(W - 10, H - 20, txt, CO.cam, 'end', 15);
    if (haySello()) { KT = 0.62; selloPapel(W / 2 - 92, 8, S.selloTxt[0], S.selloTxt[1], S.selloT0); KT = 1; }
}
function etiqueta(x, y, t, col, an = 'middle', fs = 16) {
    const w = ancho(t, fs) + 20, h = letraLegible(fs) + 11, x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    forma(R(x0 + 2, y - h / 2 + 3, w, h, h / 2), { f: INK });
    forma(R(x0, y - h / 2, w, h, h / 2), { f: '#0f2338', s: col, sw: 2 });
    T(x0 + w / 2, y + letraLegible(fs) * 0.36, t, { fs, w: 700, a: 'middle', c: col });
}

// ═════════ ARRASTRAR ═════════
function puntoMundo() { const s = LAY.movil ? MOV.s : 1; return [mouseX / s, mouseY / s]; }
function enLienzo(e) { return e && e.target && e.target.tagName === 'CANVAS'; }
function dentroMundo(x, y) { return x >= 0 && x <= SW && y >= 0 && y <= SH; }
// ¿Qué hay bajo el puntero?
function objetoEn(x, y) {
    if (S.modo === 'mapa') {
        const p = S.sonda[S.campo];
        if (Math.hypot(x - p.x, y - p.y) < 22) return { k: 'sonda' };
        const a = 0.78; for (let d = 17; d < 96; d += 8) if (Math.hypot(x - (p.x + Math.cos(a) * d), y - (p.y + Math.sin(a) * d)) < 12) return { k: 'sonda' };
        for (let i = FS().length - 1; i >= 0; i--) { const s = FS()[i], r = S.campo === 'e' ? radioCarga(s.v) : radioCuerpo({ M: s.v }) * PXMM; if (Math.hypot(x - s.x, y - s.y) < r + 6) return { k: 'f', i }; }
        if (y > 20 && y < 82 && x > 24 && x < 24 + 22 + 2 * 58 && FS().length < 4) { const j = Math.floor((x - 24 - 11) / 58); if (j === 0 || j === 1) return { k: 'nueva', j }; }
    } else if (S.modo === 'potencial') {
        const [bx, by] = puntoB();
        if (Math.hypot(x - bx, y - by) < 26) return { k: S.campo === 'g' ? 'nave' : 'qp' };
        if (S.campo === 'e') for (let i = FS().length - 1; i >= 0; i--) { const s = FS()[i]; if (Math.hypot(x - s.x, y - s.y) < radioCarga(s.v) + 6) return { k: 'f', i }; }
    }
    return null;
}
function mousePressed(e) {
    if (S.zoom || !enLienzo(e)) return;
    const [x, y] = puntoMundo();
    if (!dentroMundo(x, y)) return;
    const o = objetoEn(x, y);
    if (!o) return;
    if (o.k === 'nueva') {
        const v = S.campo === 'e' ? (o.j === 0 ? 2 : -2) : (o.j === 0 ? 1 : DATOS.Ml);
        FS().push({ v, x, y }); S.preset[S.campo] = ''; o.k = 'f'; o.i = FS().length - 1;
    }
    if (o.k === 'f') { S.selF[S.campo] = o.i; S.foco = o.i; S.arrastra = { k: 'f', i: o.i }; }
    else { S.foco = o.k; S.arrastra = { k: o.k }; }
    S.prueba = null; S.caminos = null; quitarSello();
    moverA(x, y);
    actualizarUI();
    return false;
}
function mouseDragged() {
    if (!S.arrastra) return;
    const [x, y] = puntoMundo();
    moverA(x, y);
    return false;
}
function mouseReleased() {
    const a = S.arrastra; S.arrastra = null;
    if (a && a.k === 'f' && S.modo === 'mapa') {
        const s = FS()[a.i];
        if (s && s.x < 24 + 140 && s.y < 90 && FS().length > 1) { FS().splice(a.i, 1); S.selF[S.campo] = 0; S.foco = null; anunciar({ tag: 'quita-' + Date.now(), txt: i18n.t('Fuente quitada.') }); }
        actualizarUI();
    }
}
function moverA(x, y) {
    const a = S.arrastra; if (!a) return;
    x = limita(x, 8, SW - 8); y = limita(y, 8, SH - 8);
    if (a.k === 'sonda') moverSonda(x, y);
    else if (a.k === 'f') { const s = FS()[a.i]; if (s) { s.x = x; s.y = y; S.preset[S.campo] = ''; if (S.modo === 'mapa') moverSonda(S.sonda[S.campo].x, S.sonda[S.campo].y); else fijarQp(S.qp.x, S.qp.y); } }
    else if (a.k === 'nave') { const [X, Y] = aFisica(x, y); fijarNave(X, Y); }
    else if (a.k === 'qp') fijarQp(x, y);
}
// La sonda no entra en una carga ni en un astro
function moverSonda(x, y) {
    x = limita(x, 8, SW - 8); y = limita(y, 8, SH - 8);
    for (const s of FS()) {
        const r = (S.campo === 'e' ? radioCarga(s.v) + 8 : radioCuerpo({ M: s.v }) * PXMM + 2), d = Math.hypot(x - s.x, y - s.y);
        if (d < r) { x = s.x + (x - s.x) / (d || 1) * r; y = s.y + (y - s.y) / (d || 1) * r; if (!d) x = s.x + r; }
    }
    S.sonda[S.campo] = { x, y };
}
function cursorMano() {
    const cv = document.querySelector('#canvas-container canvas'); if (!cv) return;
    let c = '';
    if (!S.zoom) { const [x, y] = puntoMundo(); if (dentroMundo(x, y) && objetoEn(x, y)) c = S.arrastra ? 'pointer' : 'pointer'; if (S.arrastra) c = 'pointer'; }
    if (cv.style.cursor !== c) cv.style.cursor = c;
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(activo(b)))); }
function uiMapa() {
    const e = S.campo === 'e', sl = $('sl-1'), s = FS()[S.selF[S.campo]] || FS()[0];
    $('lab-sl1').textContent = i18n.t(e ? 'Carga seleccionada' : 'Masa seleccionada');
    if (e) { sl.min = '-8'; sl.max = '8'; sl.step = '1'; sl.value = String(s ? s.v : 0); }
    else { sl.min = '0'; sl.max = String(MASAS.length - 1); sl.step = '1'; sl.value = String(Math.max(0, MASAS.indexOf(s ? s.v : 1))); }
    const txt = s ? (e ? (s.v > 0 ? '+' : '−') + Math.abs(s.v) + ' nC' : nombreMasa(s.v)) : '';
    $('val-sl1').textContent = txt; sl.setAttribute('aria-valuetext', txt); pintarRelleno(sl);
    const nombres = e ? [['Una', 'carga', 'una'], ['Opuestas', '+4 / −2', 'opuestas'], ['Iguales', '+2 / +2', 'iguales'], ['Tres', 'cargas', 'tres']]
        : [['Tierra', 'sola', 'tierra'], ['Tierra', 'y Luna', 'luna'], ['Dos', 'Tierras', 'dos'], ['Tres', 'masas', 'tres']];
    document.querySelectorAll('[data-preset]').forEach((b, i) => { const [a, c, k] = nombres[i]; b.dataset.preset = k; b.innerHTML = i18n.t(a) + '<small>' + i18n.t(c) + '</small>'; b.setAttribute('aria-pressed', String(S.preset[S.campo] === k)); });
    $('btn-soltar').innerHTML = '<span aria-hidden="true">●</span> ' + i18n.t(e ? 'Soltar carga de prueba' : 'Soltar masa de prueba');
    $('nota-soltar').innerHTML = i18n.t('¿sigue la línea') + '<br>' + i18n.t('de campo?');
}
function uiPotencial() {
    const g = S.campo === 'g', sl = $('sl-2');
    $('lab-sl2').textContent = i18n.t(g ? (esMovil() ? 'Distancia a la Tierra' : 'Distancia al centro de la Tierra') : 'Posición en la recta');
    if (g) {
        const r = Math.hypot(S.nave.X, S.nave.Y);
        sl.min = '6371'; sl.max = '380000'; sl.step = '1'; sl.value = String(Math.round(r * 1000));
        $('val-sl2').textContent = miles(Math.round(r * 1000 / (r > 50 ? 1000 : 1)) * (r > 50 ? 1000 : 1)) + ' km';
    } else { sl.min = '0.2'; sl.max = '17.4'; sl.step = '0.1'; sl.value = String(S.qp.x / PXCM); $('val-sl2').textContent = f1(S.qp.x / PXCM, 1) + ' cm'; }
    sl.setAttribute('aria-valuetext', $('val-sl2').textContent); pintarRelleno(sl);
    const chips = g ? [['Superficie', '6371 km'], ['EEI', '6771 km'], ['Geoestac.', '42 164 km'], ['P. neutro', '346 000 km']] : [['Cerca de q₁', f1(1.6, 1) + ' cm'], ['V = 0', i18n.t('entre ellas')], ['Mitad', i18n.t('entre ellas')], ['Lejos', i18n.t('a la derecha')]];
    const valG = [DATOS.Rt, DATOS.rEEI, DATOS.rGeo, R_NEUTRO];
    document.querySelectorAll('[data-chip2]').forEach((b, i) => {
        b.innerHTML = i18n.t(chips[i][0]) + '<small>' + chips[i][1] + '</small>';
        const on = g ? Math.abs(Math.hypot(S.nave.X, S.nave.Y) - valG[i]) < 0.05 && Math.abs(S.nave.Y) < 0.05 : false;
        b.setAttribute('aria-pressed', String(on));
        b.disabled = !g && i > 0 && FS().length < 2;
    });
    $('nota-caminos').innerHTML = g ? i18n.t('lleva 1 kg de A a B') + '<br>' + i18n.t('por dos caminos') : i18n.t('lleva +1 nC de A a B') + '<br>' + i18n.t('por dos caminos');
}
function uiLanzar() {
    const P = PART(), sl = $('sl-vel');
    $('sl-v').value = String(S.tension); $('val-v').textContent = S.tension + ' V'; $('sl-v').setAttribute('aria-valuetext', S.tension + ' V');
    marcar('[data-v]', x => +x.dataset.v === S.tension, 'aria-pressed');
    sl.min = String(P.vMin / P.ud); sl.max = String(P.vMax / P.ud); sl.step = '0.1'; sl.value = String(S.vel / P.ud);
    const ex = Math.round(Math.log10(P.ud)), sup = String(ex).split('').map(c => SUP[c]).join(''), vt = f1(S.vel / P.ud, 1) + '·10' + sup + ' m/s';
    $('val-vel').textContent = vt; sl.setAttribute('aria-valuetext', vt);
    ['sl-v', 'sl-vel'].forEach(id => pintarRelleno($(id)));
    const D = S.disparo;
    $('btn-disparar').innerHTML = '<span aria-hidden="true">▶</span> ' + i18n.t(D && !D.fin ? 'Disparando…' : D ? 'Disparar otra vez' : 'Disparar');
}
function actualizarUI() {
    const b = document.body.classList;
    MODOS.forEach(k => b.toggle('modo-' + k, k === S.modo));
    b.toggle('campo-g', S.campo === 'g');
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-campo]', x => x.dataset.campo === S.campo);
    marcar('[data-part]', x => x.dataset.part === S.part);
    [['sw-lineas', S.lineas], ['sw-rejilla', S.rejilla], ['sw-equi', S.equi], ['sw-mapa', S.mapaPot], ['sw-equi2', S.equi2], ['sw-lineas2', S.lineas2], ['sw-lineas3', S.lineas3], ['sw-vect', S.vectores], ['sw-g', S.conG]].forEach(([id, v]) => $(id).setAttribute('aria-checked', String(v)));
    uiMapa(); uiPotencial(); uiLanzar();
    escribirFrase();
}
function escribirFrase() {
    let a, c;
    if (S.modo === 'mapa') {
        a = i18n.t('Arrastra el punto de medida o mueve las fuentes.');
        c = S.campo === 'e' ? i18n.t('las líneas salen de + y llegan a −') : i18n.t('todas las líneas entran: la gravedad solo atrae');
    } else if (S.modo === 'potencial') {
        a = i18n.t(S.campo === 'g' ? 'Arrastra la nave de A a B.' : 'Arrastra la carga de prueba de A a B.');
        c = i18n.t('el trabajo solo depende del principio y del final');
    } else {
        a = i18n.t('Pulsa «Disparar» y mira la desviación.');
        c = S.part === 'electron' ? i18n.t('el peso del electrón no se nota') : i18n.t('mucho más pesado: hay que lanzarlo más despacio');
    }
    $('frase').innerHTML = `<strong>${a}</strong><br><em>${c}</em>`;
}
function cambiarModo(m, forzar) {
    if (m === S.modo && !forzar) return;
    S.modo = m; S.zoom = null; quitarSello(); S.arrastra = null; S.foco = null;
    if (m === 'lanzar') { S.campoAntes = S.campo; S.campo = 'e'; } else if (S.campoAntes) { S.campo = S.campoAntes; S.campoAntes = null; }
    actualizarUI();
    rehacerComposicion();
    colocarSello();
}
function cambiarCampo(c) {
    if (c === S.campo || S.modo === 'lanzar') return;
    S.campo = c; S.prueba = null; S.caminos = null; S.foco = null; quitarSello();
    actualizarUI();
}
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
function fijarPreset(k) {
    const L = S.campo === 'e' ? PRESETS_E[k] : PRESETS_G[k]; if (!L) return;
    S.fuentes[S.campo] = copia(L); S.preset[S.campo] = k; S.selF[S.campo] = 0; S.prueba = null; S.foco = null; quitarSello();
    if (S.campo === 'g') S.sonda.g = k === 'tierra' ? { x: 300 + 6.771 * PXMM * Math.cos(-0.5), y: 270 + 6.771 * PXMM * Math.sin(-0.5) } : { x: 440, y: k === 'tres' ? 250 : 200 };
    moverSonda(S.sonda[S.campo].x, S.sonda[S.campo].y);
    actualizarUI();
}
function fijarValorFuente(n) {
    const s = FS()[S.selF[S.campo]]; if (!s) return;
    if (S.campo === 'e') { n = Math.round(n); if (n === 0) n = s.v > 0 ? -1 : 1; s.v = limita(n, -8, 8); }
    else s.v = MASAS[limita(Math.round(n), 0, MASAS.length - 1)];
    S.preset[S.campo] = ''; S.prueba = null; quitarSello();
    moverSonda(S.sonda[S.campo].x, S.sonda[S.campo].y);
    actualizarUI();
}
function chipPotencial(i) {
    if (S.campo === 'g') { fijarNave([DATOS.Rt, DATOS.rEEI, DATOS.rGeo, R_NEUTRO][i], 0); }
    else {
        const F = FS(), q1 = F[0], q2 = F[1]; if (!q1) return;
        if (i === 0) fijarQp(q1.x + PXCM * 1.6, q1.y);
        else if (i === 3) fijarQp(SW - 20, q1.y);
        else if (q2) {
            if (i === 2) fijarQp((q1.x + q2.x) / 2, (q1.y + q2.y) / 2);
            else { let a = 0, b = 1; const V = (u) => lecturaEn(q1.x + (q2.x - q1.x) * u, q1.y + (q2.y - q1.y) * u).v; if (Math.sign(V(0.05)) === Math.sign(V(0.95))) return; for (let k = 0; k < 40; k++) { const mm = (a + b) / 2; if (Math.sign(V(mm)) === Math.sign(V(0.05))) a = mm; else b = mm; } fijarQp(q1.x + (q2.x - q1.x) * a, q1.y + (q2.y - q1.y) * a); }
        }
    }
    S.caminos = null; quitarSello(); actualizarUI();
}
function fijarParticula(k) { if (!PARTICULAS[k]) return; S.part = k; S.vel = PARTICULAS[k].vRef; S.disparo = null; S.impactos = []; quitarSello(); actualizarUI(); }
function fijarTension(v) { S.tension = limita(Math.round(v / 10) * 10, 0, 400); S.disparo = null; quitarSello(); actualizarUI(); }
function fijarVel(v) { const P = PART(); S.vel = limita(v, P.vMin, P.vMax); S.disparo = null; quitarSello(); actualizarUI(); }
function interruptor(id, fn) { $(id).addEventListener('click', () => { if ($(id).disabled) return; fn(); actualizarUI(); }); }
function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-campo]').forEach(b => b.addEventListener('click', () => cambiarCampo(b.dataset.campo)));
    document.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => fijarParticula(b.dataset.part)));
    // Mapa
    $('sl-1').addEventListener('input', (e) => fijarValorFuente(+e.target.value));
    document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => fijarPreset(b.dataset.preset)));
    $('btn-soltar').addEventListener('click', soltarPrueba);
    interruptor('sw-lineas', () => { S.lineas = !S.lineas; });
    interruptor('sw-rejilla', () => { S.rejilla = !S.rejilla; });
    interruptor('sw-equi', () => { S.equi = !S.equi; });
    // Potencial
    $('sl-2').addEventListener('input', (e) => { if (S.campo === 'g') fijarNave(+e.target.value / 1000, 0); else fijarQp(+e.target.value * PXCM, S.qp.y); S.caminos = null; quitarSello(); });
    document.querySelectorAll('[data-chip2]').forEach((b, i) => b.addEventListener('click', () => chipPotencial(i)));
    $('btn-caminos').addEventListener('click', compararCaminos);
    interruptor('sw-mapa', () => { S.mapaPot = !S.mapaPot; });
    interruptor('sw-equi2', () => { S.equi2 = !S.equi2; });
    interruptor('sw-lineas2', () => { S.lineas2 = !S.lineas2; });
    // Lanzar
    $('sl-v').addEventListener('input', (e) => fijarTension(+e.target.value));
    document.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => fijarTension(+b.dataset.v)));
    $('sl-vel').addEventListener('input', (e) => fijarVel(+e.target.value * PART().ud));
    $('btn-disparar').addEventListener('click', disparar);
    interruptor('sw-lineas3', () => { S.lineas3 = !S.lineas3; });
    interruptor('sw-vect', () => { S.vectores = !S.vectores; });
    interruptor('sw-g', () => { S.conG = !S.conG; });

    $('btn-reiniciar').addEventListener('click', reiniciar);
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    $('zoom-g1').addEventListener('click', ampliar);
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(); });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    iniciarEnlaceClase({ ruta: 'campos', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [i18n.t('Con el foco en el plano: Tab elige una carga, una masa, el punto de medida o la nave; las flechas la mueven (con Mayús, más despacio); Supr quita una fuente'), i18n.t('S: soltar la carga o la masa de prueba · C: comparar caminos · D: disparar')]);
    const cv = () => document.querySelector('#canvas-container canvas');
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) { ampliar(); return; }
        const enPlano = e.target === cv();
        if (enPlano && e.key === 'Tab') {
            const lista = S.modo === 'mapa' ? [...FS().keys(), 'sonda'] : S.modo === 'potencial' ? (S.campo === 'g' ? ['nave'] : [...FS().keys(), 'qp']) : [];
            const i = lista.indexOf(S.foco), j = i + (e.shiftKey ? -1 : 1);
            if (j >= 0 && j < lista.length || (i < 0 && lista.length)) { e.preventDefault(); S.foco = lista[i < 0 ? (e.shiftKey ? lista.length - 1 : 0) : j]; if (typeof S.foco === 'number') { S.selF[S.campo] = S.foco; uiMapa(); } anunciar({ tag: 'foco-' + Date.now(), txt: nombreFoco() }); }
            else S.foco = null;
            return;
        }
        if (!e.target.closest || (!enPlano && e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"], button'))) return;
        const k = e.key.toLowerCase(), dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if ((dx || dy) && enPlano && S.foco != null) {
            e.preventDefault();
            const paso = S.modo === 'mapa' && S.campo === 'g' ? (e.shiftKey ? 2 : 10) : (e.shiftKey ? 5 : 25);
            S.prueba = null; S.caminos = null; quitarSello();
            if (S.foco === 'sonda') moverSonda(S.sonda[S.campo].x + dx * paso, S.sonda[S.campo].y + dy * paso);
            else if (S.foco === 'nave') { const [x, y] = puntoB(); const [X, Y] = aFisica(x + dx * paso * 0.6, y + dy * paso * 0.6); fijarNave(X, Y); }
            else if (S.foco === 'qp') fijarQp(S.qp.x + dx * paso, S.qp.y + dy * paso);
            else { const s = FS()[S.foco]; if (s) { s.x = limita(s.x + dx * paso, 8, SW - 8); s.y = limita(s.y + dy * paso, 8, SH - 8); S.preset[S.campo] = ''; } }
            actualizarUI();
        }
        else if ((e.key === 'Delete' || e.key === 'Backspace') && enPlano && typeof S.foco === 'number' && FS().length > 1) { FS().splice(S.foco, 1); S.foco = null; S.selF[S.campo] = 0; S.preset[S.campo] = ''; actualizarUI(); anunciar({ tag: 'quita-' + Date.now(), txt: i18n.t('Fuente quitada.') }); }
        else if (k === 's' && S.modo === 'mapa') soltarPrueba();
        else if (k === 'c' && S.modo === 'potencial') compararCaminos();
        else if (k === 'd' && S.modo === 'lanzar') disparar();
        else if (k === 'r') reiniciar();
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo_ => {
        grupo_.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo_.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-campos-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}
function nombreFoco() {
    if (S.foco === 'sonda') return i18n.t('Punto de medida');
    if (S.foco === 'nave') return i18n.t('Nave');
    if (S.foco === 'qp') return i18n.t('Carga de prueba');
    const s = FS()[S.foco]; if (!s) return '';
    return S.campo === 'e' ? i18n.t('Carga de {q} nC', { q: (s.v > 0 ? '+' : '−') + Math.abs(s.v) }) : nombreMasa(s.v);
}

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
const coma = (v) => String(v).replace('.', ',');
function parametrosClase(p) {
    if (S.modo !== 'mapa') p.set('modo', S.modo);
    if (S.modo === 'lanzar') {
        if (S.part !== 'electron') p.set('particula', S.part);
        if (S.tension !== 200) p.set('v', String(S.tension));
        if (S.vel !== PART().vRef) p.set('vel', coma(+(S.vel / PART().ud).toFixed(1)));
        if (!S.conG) p.set('g', '0');
        return;
    }
    if (S.campo === 'g') p.set('campo', 'g');
    if (S.modo === 'mapa') {
        const pre = S.preset[S.campo];
        if (pre && pre !== (S.campo === 'e' ? 'opuestas' : 'tierra')) p.set('fuentes', pre);
        else if (!pre) p.set(S.campo === 'e' ? 'cargas' : 'masas', FS().map(s => coma(+s.v.toFixed(4))).join(','));
        if (!S.lineas) p.set('lineas', '0');
        if (!S.rejilla) p.set('rejilla', '0');
        if (S.equi) p.set('equi', '1');
    } else {
        if (!S.mapaPot) p.set('mapa', '0');
        if (!S.equi2) p.set('equi', '0');
        if (S.lineas2) p.set('lineas', '1');
        if (S.campo === 'g') p.set('r', String(Math.round(Math.hypot(S.nave.X, S.nave.Y) * 1000)));
    }
}
function notaClase(partes) {
    const campo = i18n.t(S.campo === 'e' ? 'eléctrico' : 'gravitatorio');
    if (S.modo === 'mapa') partes.push(i18n.t('«El mapa del campo» ({c})', { c: campo }));
    else if (S.modo === 'potencial') partes.push(i18n.t('«Potencial y energía» ({c})', { c: campo }));
    else partes.push(i18n.t('«Lanzar en el campo» con {p} y {v} V', { p: i18n.t(PART().nombre).toLowerCase(), v: S.tension }));
}
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v), num = (v) => parseFloat(v.replace(',', '.'));
    const q = new URLSearchParams(location.search);
    const lista = (v, campo) => {
        const n = v.split(/[;,](?=\s*[-+]?\d)/).map(num).filter(isFinite).slice(0, 4);
        if (!n.length) return;
        const P = campo === 'e' ? PRESETS_E : PRESETS_G, ya = Object.keys(P).find(k => P[k].length === n.length && P[k].every(([v2], i) => Math.abs(v2 - n[i]) < 1e-3));
        if (ya) { S.fuentes[campo] = copia(P[ya]); S.preset[campo] = ya; return; }
        S.fuentes[campo] = n.map((v2, i) => ({ v: campo === 'e' ? limita(Math.round(v2) || 1, -8, 8) : (MASAS.reduce((a, b) => Math.abs(b - v2) < Math.abs(a - v2) ? b : a, 1)), x: SW * (i + 1) / (n.length + 1), y: 290 }));
        S.preset[campo] = '';
    };
    aplicarParametrosUrl({
        tema:      (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo:      (v) => { const k = { mapa: 'mapa', lineas: 'mapa', potencial: 'potencial', energia: 'potencial', 'energía': 'potencial', lanzar: 'lanzar', placas: 'lanzar' }[v]; if (k) cambiarModo(k); },
        campo:     (v) => { const k = { e: 'e', electrico: 'e', 'eléctrico': 'e', g: 'g', gravitatorio: 'g', gravedad: 'g' }[v]; if (k) cambiarCampo(k); },
        fuentes:   (v) => { if ((S.campo === 'e' ? PRESETS_E : PRESETS_G)[v]) fijarPreset(v); },
        cargas:    (v) => { lista(v, 'e'); },
        masas:     (v) => { lista(v, 'g'); },
        lineas:    (v) => { if (S.modo === 'potencial') S.lineas2 = si(v); else S.lineas = si(v); },
        rejilla:   (v) => { S.rejilla = si(v); },
        equi:      (v) => { if (S.modo === 'potencial') S.equi2 = si(v); else S.equi = si(v); },
        mapa:      (v) => { S.mapaPot = si(v); },
        r:         (v) => { const n = num(v); if (isFinite(n)) fijarNave(limita(n, 6371, 380000) / 1000, 0); },
        particula: (v) => { const k = { electron: 'electron', 'electrón': 'electron', proton: 'proton', 'protón': 'proton', alfa: 'alfa', 'α': 'alfa' }[v]; if (k) fijarParticula(k); },
        v:         (v) => { const n = num(v); if (isFinite(n)) fijarTension(n); },
        vel:       (v) => { const n = num(v); if (isFinite(n)) fijarVel(n * PART().ud); },
        g:         (v) => { S.conG = si(v); },
        retos:     (v) => { if (si(v)) abrirRetos(); },
        ...TIEMPO.ui.urlParam,
    });
    if (q.toString()) actualizarUI();
}

// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
const MANDOS_LADO = ['mandos-mapa', 'mandos-potencial', 'mandos-lanzar'];   // en el móvil girado, los mandos de debajo de la escena van a la columna izquierda
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 884, h: 540, mandos: MANDOS_LADO },
    { nombre: 'Explicación', x: 888, y: 0, w: 442, h: 268, mandos: MANDOS_LADO },
    { nombre: 'Gráfica', x: 888, y: 268, w: 442, h: 412, mandos: MANDOS_LADO },
];
