// Personaje 3D de Vectyo (Crear → Motion graphics). Se carga solo al abrir esa sección.
// Siete prototipos: A–D (simples) y E–G (elaborados). Todos llevan SIEMPRE la remera negra
// con el isotipo y "VECTYO" adelante y "VECTYO" en la espalda: eso no se puede modificar.
// Lo que sí se modifica: colores de piel, pelo, pantalón y zapatillas, y algunos accesorios.
// Tres.js va en vendor/ porque el panel solo carga código propio (CSP 'self').

const ISO = 'M0 0 L40 0 L77 45 L40 90 L0 90 L37 45 Z M51.5 45 L22.72 80 L33.72 80 L62.5 45 L33.72 10 L22.72 10 Z M52 0 L76 0 L113 45 L76 90 L52 90 L89 45 Z';
const PALABRA = 'M0 0 L5.2 0 L13 15.6 L20.8 0 L26 0 L15.3 21 L10.7 21 Z M40 0 L59 0 L59 4.5 L44.5 4.5 L44.5 8.25 L56 8.25 L56 12.75 L44.5 12.75 L44.5 16.5 L59 16.5 L59 21 L40 21 Z M93 0 L77.5 0 A5.5 5.5 0 0 0 72 5.5 L72 15.5 A5.5 5.5 0 0 0 77.5 21 L93 21 L93 16.5 L77.5 16.5 A1 1 0 0 1 76.5 15.5 L76.5 5.5 A1 1 0 0 1 77.5 4.5 L93 4.5 Z M105 0 L126 0 L126 4.5 L117.75 4.5 L117.75 21 L113.25 21 L113.25 4.5 L105 4.5 Z M139 0 L144.5 0 L150 8.5 L155.5 0 L161 0 L152.25 13.5 L152.25 21 L147.75 21 L147.75 13.5 Z M178.5 0 L188.5 0 A5.5 5.5 0 0 1 194 5.5 L194 15.5 A5.5 5.5 0 0 1 188.5 21 L178.5 21 A5.5 5.5 0 0 1 173 15.5 L173 5.5 A5.5 5.5 0 0 1 178.5 0 Z M178.5 4.5 A1 1 0 0 0 177.5 5.5 L177.5 15.5 A1 1 0 0 0 178.5 16.5 L188.5 16.5 A1 1 0 0 0 189.5 15.5 L189.5 5.5 A1 1 0 0 0 188.5 4.5 Z';
const NEGRO_REMERA = '#141214';

// ------------------------------------------------------------------
// Catálogo: lo que se puede elegir y los valores de fábrica
// ------------------------------------------------------------------
export const PERSONAJES = [
  { id: 'A', nombre: 'Low poly clásico', texto: 'Proporciones reales y pocas caras. El más neutro.',
    piel: '#C98E6B', pelo: '#2B1D14', pantalon: '#2F3A4A', zapato: '#EDEDED' },
  { id: 'B', nombre: 'Bloques', texto: 'Todo de cubos. Fácil de animar, se reconoce de lejos.',
    piel: '#E3B08A', pelo: '#5A3A22', pantalon: '#3A3036', zapato: '#0057B8' },
  { id: 'C', nombre: 'Cabezón carismático', texto: 'Cabeza grande, barba y ojos expresivos.',
    piel: '#8A5A3C', pelo: '#1A1412', pantalon: '#2E2A2C', zapato: '#F5F2F3' },
  { id: 'D', nombre: 'Facetado moderno', texto: 'Alto y anguloso, anteojos y barba corta.',
    piel: '#D7A27F', pelo: '#3B2A20', pantalon: '#4A4F57', zapato: '#F5F2F3' },
  { id: 'E', nombre: 'El cercano', texto: 'Jopo, barba de dos días, jean y reloj.', elaborado: true,
    piel: '#C68A64', pelo: '#2A1C14', pantalon: '#3B5A7A', zapato: '#F5F2F3', anteojos: false, reloj: true, barba: true },
  { id: 'F', nombre: 'El creativo', texto: 'Rodete, barba, anteojos y auriculares.', elaborado: true,
    piel: '#E2B595', pelo: '#6B4A2E', pantalon: '#232326', zapato: '#0057B8', anteojos: true, reloj: true, barba: true, auriculares: true },
  { id: 'G', nombre: 'El emprendedor', texto: 'Rizos, sonrisa, celular y cargo.', elaborado: true,
    piel: '#7A4E34', pelo: '#141012', pantalon: '#9C8C6E', zapato: '#F5F2F3', anteojos: false, reloj: false, barba: false, celular: true },
];
export const MUESTRAS = {
  piel: ['#F1C9A5', '#E2B595', '#D7A27F', '#C68A64', '#A86F4C', '#8A5A3C', '#6B432C', '#4A2E1F'],
  pelo: ['#141012', '#2A1C14', '#5A3A22', '#6B4A2E', '#A0703F', '#D8B26A', '#8C8C8C', '#542F3C'],
  pantalon: ['#232326', '#2F3A4A', '#3B5A7A', '#4A4F57', '#3A3036', '#9C8C6E', '#5B6B4E', '#542F3C'],
  zapato: ['#F5F2F3', '#EDEDED', '#141214', '#0057B8', '#542F3C', '#CCDDF1', '#9C8C6E', '#B3261E'],
};
export const ACCESORIOS = [['anteojos', 'Anteojos'], ['reloj', 'Reloj'], ['barba', 'Barba'], ['auriculares', 'Auriculares'], ['celular', 'Celular en la mano']];

// ------------------------------------------------------------------
// Construcción
// ------------------------------------------------------------------
let THREE = null;
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.75, metalness: 0, ...extra });
const malla = (geo, m, pos = [0, 0, 0], esc) => { const o = new THREE.Mesh(geo, m); o.position.set(...pos); if (esc) o.scale.set(...esc); o.castShadow = true; return o; };
const oscurecer = (hex, f) => { const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString(); };
function textura(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function lienzo(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = NEGRO_REMERA; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff';
  return [c, x];
}
function dibujar(x, d, px, py, s) { x.save(); x.translate(px, py); x.scale(s, s); x.fill(new Path2D(d), 'evenodd'); x.restore(); }

// remera de caja (A–D)
function texturaCaja(ancho, alto, lado) {
  const W = 1024, H = Math.round(W * alto / ancho), [c, x] = lienzo(W, H);
  if (lado === 'frente') {
    const s = W * 0.34 / 113; dibujar(x, ISO, W / 2 - 113 * s / 2, H * 0.17, s);
    const p = W * 0.46 / 194; dibujar(x, PALABRA, W / 2 - 194 * p / 2, H * 0.17 + 90 * s + H * 0.06, p);
  } else { const p = W * 0.62 / 194; dibujar(x, PALABRA, W / 2 - 194 * p / 2, H * 0.22, p); }
  return textura(c);
}
// remera torneada (E–G): una cara de las 12 queda justo al frente
const SEG = 12, PHI0 = 13 * Math.PI / 12, U_FRENTE = 5.5 / SEG, ALTO_T = 0.6;
function texturaTorso(circ) {
  const W = 2048, m = W / circ, [c, x] = lienzo(W, Math.round(ALTO_T * m));
  const s = 0.15 * m / 113, cx = U_FRENTE * W, y0 = 0.14 * m;
  dibujar(x, ISO, cx - 113 * s / 2, y0, s);
  const p = 0.21 * m / 194; dibujar(x, PALABRA, cx - 194 * p / 2, y0 + 90 * s + 0.035 * m, p);
  const q = 0.3 * m / 194, bx = ((U_FRENTE + 0.5) % 1) * W;
  for (const dx of [0, -W, W]) dibujar(x, PALABRA, bx + dx - 194 * q / 2, 0.12 * m, q);
  return textura(c);
}

// ---------- A–D ----------
// cada ojo es un grupo (para parpadear) con la "mirada" adentro (para mirar a los costados)
function ojosSimples(cab, y, z, sep, r, conBlanco) {
  cab.userData.ojos = [];
  for (const l of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(l * sep, y, z); cab.add(o);
    const mir = new THREE.Group(); o.add(mir);
    if (conBlanco) o.add(malla(new THREE.IcosahedronGeometry(r * 1.7, 0), mat('#f3eef0'), [0, 0, -r * 0.6]));
    mir.add(malla(new THREE.IcosahedronGeometry(r, 0), mat('#141014'), [0, 0, conBlanco ? r * 0.5 : 0]));
    cab.userData.ojos.push({ l, grupo: o, mirada: mir });
  }
}
const SIMPLES = {
  A: { piernas: 0.86, torsoAncho: 0.44, torsoAlto: 0.6, torsoProf: 0.24, cintura: 0.86, cadera: 0.1, brazos: 0.46, lados: 6,
    cabeza(c, piel, k) {
      c.add(malla(new THREE.IcosahedronGeometry(0.135, 1), piel, [0, 0.15, 0], [0.92, 1.12, 1]));
      c.add(malla(new THREE.IcosahedronGeometry(0.14, 1), mat(k.pelo), [0, 0.225, -0.02], [0.98, 0.62, 1.02]));
      ojosSimples(c, 0.165, 0.118, 0.045, 0.014);
      const n = malla(new THREE.ConeGeometry(0.022, 0.05, 4), piel, [0, 0.13, 0.135]); n.rotation.x = Math.PI / 2; c.add(n);
      for (const l of [-1, 1]) c.add(malla(new THREE.IcosahedronGeometry(0.03, 0), piel, [l * 0.125, 0.15, 0], [0.5, 1, 0.8]));
    } },
  B: { cajas: true, piernas: 0.8, torsoAncho: 0.42, torsoAlto: 0.58, torsoProf: 0.22, cintura: 1, cadera: 0.1, brazos: 0.42, lados: 4,
    cabeza(c, piel, k) {
      c.add(malla(new THREE.BoxGeometry(0.28, 0.3, 0.27), piel, [0, 0.16, 0]));
      const pelo = mat(k.pelo);
      c.add(malla(new THREE.BoxGeometry(0.3, 0.08, 0.29), pelo, [0, 0.33, 0]));
      c.add(malla(new THREE.BoxGeometry(0.3, 0.2, 0.06), pelo, [0, 0.24, -0.125]));
      c.add(malla(new THREE.BoxGeometry(0.3, 0.05, 0.08), pelo, [0, 0.29, 0.12]));
      for (const l of [-1, 1]) {
        c.add(malla(new THREE.BoxGeometry(0.05, 0.05, 0.02), mat('#f3eef0'), [l * 0.06, 0.18, 0.137]));
        c.add(malla(new THREE.BoxGeometry(0.025, 0.035, 0.02), mat('#141014'), [l * 0.06, 0.175, 0.147]));
      }
      c.add(malla(new THREE.BoxGeometry(0.09, 0.018, 0.02), mat('#7a3f3a'), [0, 0.08, 0.137]));
    } },
  C: { piernas: 0.62, torsoAncho: 0.46, torsoAlto: 0.5, torsoProf: 0.26, cintura: 0.9, cadera: 0.11, brazos: 0.36, lados: 6,
    cabeza(c, piel, k) {
      c.add(malla(new THREE.SphereGeometry(0.21, 8, 6), piel, [0, 0.21, 0]));
      const pelo = mat(k.pelo);
      [[0, 0.4, 0], [-0.1, 0.37, 0.05], [0.1, 0.37, 0.05], [-0.15, 0.31, -0.05], [0.15, 0.31, -0.05], [0, 0.36, -0.12], [-0.08, 0.38, -0.08], [0.08, 0.38, -0.08], [0, 0.36, 0.1]]
        .forEach((p) => c.add(malla(new THREE.IcosahedronGeometry(0.085, 0), pelo, p)));
      c.add(malla(new THREE.IcosahedronGeometry(0.16, 1), pelo, [0, 0.1, 0.06], [1.05, 0.62, 0.85]));
      c.add(malla(new THREE.BoxGeometry(0.1, 0.02, 0.02), mat('#c98f86'), [0, 0.11, 0.2]));
      ojosSimples(c, 0.24, 0.185, 0.075, 0.022, true);
      for (const l of [-1, 1]) c.add(malla(new THREE.BoxGeometry(0.08, 0.018, 0.02), pelo, [l * 0.075, 0.3, 0.19]));
      const n = malla(new THREE.ConeGeometry(0.03, 0.06, 4), piel, [0, 0.19, 0.215]); n.rotation.x = Math.PI / 2; c.add(n);
    } },
  D: { piernas: 0.92, torsoAncho: 0.42, torsoAlto: 0.62, torsoProf: 0.22, cintura: 0.8, cadera: 0.095, brazos: 0.5, lados: 5,
    cabeza(c, piel, k) {
      c.add(malla(new THREE.CylinderGeometry(0.12, 0.07, 0.24, 6), piel, [0, 0.13, 0]));
      c.add(malla(new THREE.CylinderGeometry(0.1, 0.12, 0.07, 6), piel, [0, 0.285, 0]));
      const pelo = mat(k.pelo);
      c.add(malla(new THREE.CylinderGeometry(0.115, 0.13, 0.08, 6), pelo, [0, 0.33, -0.012]));
      c.add(malla(new THREE.CylinderGeometry(0.105, 0.075, 0.12, 6), pelo, [0, 0.07, 0.006], [1.02, 1, 1.02]));
      ojosSimples(c, 0.2, 0.108, 0.048, 0.012);
      const negro = mat('#111111', { roughness: 0.4 });
      for (const l of [-1, 1]) c.add(malla(new THREE.TorusGeometry(0.032, 0.006, 4, 6), negro, [l * 0.048, 0.2, 0.118]));
      c.add(malla(new THREE.BoxGeometry(0.03, 0.008, 0.008), negro, [0, 0.205, 0.122]));
      const n = malla(new THREE.ConeGeometry(0.02, 0.05, 4), piel, [0, 0.16, 0.125]); n.rotation.x = Math.PI / 2; c.add(n);
    } },
};
function armarSimple(k) {
  const cfg = SIMPLES[k.id];
  const g = new THREE.Group();
  // k.camisa: solo para personajes que no son del equipo (clientes). El equipo lleva siempre la remera de Vectyo.
  const piel = mat(k.piel), pantalon = mat(k.pantalon), zapato = mat(k.zapato), remera = mat(k.camisa || NEGRO_REMERA);
  const zapH = 0.07, caderaY = zapH + cfg.piernas, W = cfg.torsoAncho, Hs = cfg.torsoAlto, D = cfg.torsoProf;
  const rig = { caderas: [], hombros: [], ojos: [], cejas: [], bocas: null, cel: null };
  // piernas: cadera → rodilla → zapato
  const M = cfg.piernas / 2;
  for (const l of [-1, 1]) {
    const cad = new THREE.Group(); cad.position.set(l * cfg.cadera, caderaY, 0); g.add(cad);
    const muslo = cfg.cajas ? new THREE.BoxGeometry(0.15, M + 0.02, 0.17) : new THREE.CylinderGeometry(0.085, 0.076, M + 0.02, cfg.lados);
    muslo.translate(0, -M / 2, 0); cad.add(malla(muslo, pantalon));
    const rod = new THREE.Group(); rod.position.y = -M; cad.add(rod);
    const tibia = cfg.cajas ? new THREE.BoxGeometry(0.145, M, 0.165) : new THREE.CylinderGeometry(0.076, 0.066, M, cfg.lados);
    tibia.translate(0, -M / 2, 0); rod.add(malla(tibia, pantalon));
    rod.add(malla(new THREE.BoxGeometry(0.14, zapH, 0.27), zapato, [0, -M - zapH / 2 + 0.005, 0.04]));
    rig.caderas.push({ l, cad, rod });
  }
  // todo lo de arriba de la cadera cuelga de "sup" (para inclinar el cuerpo)
  const sup = new THREE.Group(); sup.position.y = caderaY; g.add(sup); rig.sup = sup; rig.supY = caderaY;
  const tg = new THREE.BoxGeometry(W, Hs, D, 1, 1, 1), pos = tg.attributes.position;
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) < 0) { pos.setX(i, pos.getX(i) * cfg.cintura); pos.setZ(i, pos.getZ(i) * 0.92); }
  tg.computeVertexNormals();
  const frente = k.camisa ? remera : mat('#ffffff', { map: texturaCaja(W * cfg.cintura * 0.5 + W * 0.5, Hs, 'frente') });
  const espalda = k.camisa ? remera : mat('#ffffff', { map: texturaCaja(W, Hs, 'espalda') });
  sup.add(malla(tg, [remera, remera, remera, remera, frente, espalda], [0, Hs / 2, 0]));
  const hombroY = Hs - 0.06, sub = cfg.brazos * 0.45, ant = cfg.brazos * 0.55;
  for (const l of [-1, 1]) {
    const h = new THREE.Group(); h.position.set(l * (W / 2 + 0.035), hombroY, 0); sup.add(h);
    const manga = cfg.cajas ? new THREE.BoxGeometry(0.15, 0.2, 0.15) : new THREE.CylinderGeometry(0.078, 0.07, 0.2, cfg.lados); manga.translate(0, -0.1, 0);
    const brazo = cfg.cajas ? new THREE.BoxGeometry(0.1, sub + 0.08, 0.1) : new THREE.CylinderGeometry(0.05, 0.047, sub + 0.08, cfg.lados); brazo.translate(0, -0.16 - sub / 2, 0);
    h.add(malla(manga, remera), malla(brazo, piel));
    const codo = new THREE.Group(); codo.position.y = -0.2 - sub; h.add(codo);
    if (!cfg.cajas) codo.add(malla(new THREE.IcosahedronGeometry(0.047, 0), piel));
    const fore = cfg.cajas ? new THREE.BoxGeometry(0.1, ant, 0.1) : new THREE.CylinderGeometry(0.047, 0.042, ant, cfg.lados); fore.translate(0, -ant / 2, 0);
    codo.add(malla(fore, piel));
    codo.add(malla(cfg.cajas ? new THREE.BoxGeometry(0.1, 0.11, 0.1) : new THREE.IcosahedronGeometry(0.055, 0), piel, [0, -ant - 0.045, 0]));
    if (l === 1) rig.cel = celular(codo, [0, -ant - 0.07, 0.05]);
    rig.hombros.push({ l, h, codo, baseY: hombroY });
  }
  sup.add(malla(cfg.cajas ? new THREE.BoxGeometry(0.1, 0.08, 0.1) : new THREE.CylinderGeometry(0.05, 0.055, 0.09, cfg.lados), piel, [0, Hs + 0.03, 0]));
  const cabeza = new THREE.Group(); cabeza.position.y = Hs + 0.07;
  cfg.cabeza(cabeza, piel, k);
  sup.add(cabeza); rig.cabeza = cabeza;
  rig.ojos = cabeza.userData.ojos || [];
  rig.cel.visible = rig.celFijo = !!k.celular;
  g.rig = rig;
  return g;
}
// celular (se muestra si el personaje lo lleva o si la expresión lo pide)
function celular(padre, pos) {
  const cel = new THREE.Group(); cel.position.set(...pos); padre.add(cel);
  cel.add(malla(new THREE.BoxGeometry(0.048, 0.098, 0.01), mat('#0d0d0d', { roughness: 0.3 })));
  cel.add(malla(new THREE.BoxGeometry(0.042, 0.088, 0.002), mat('#0057B8', { emissive: '#0057B8', emissiveIntensity: 0.9 }), [0, 0, 0.006]));
  return cel;
}

// ---------- E–G ----------
const DETALLE = {
  E: { ojos: '#5a3b22', labio: '#9b5a4a', mandibula: 0.3, franja: '#0057B8', barbaR: 0.1215, barbaColor: (k) => oscurecer(k.piel, 0.74),
    peinado(c, pelo) {
      [[-0.05, 0.27, 0.05, 0.9, 0.2], [-0.015, 0.285, 0.06, 1.0, 0.05], [0.02, 0.285, 0.055, 1.0, -0.05], [0.055, 0.27, 0.045, 0.9, -0.2], [0, 0.29, 0.0, 0.6, 0]]
        .forEach(([x, y, z, rx, rz]) => { const m = malla(new THREE.ConeGeometry(0.045, 0.11, 4), pelo, [x, y, z]); m.rotation.set(rx, 0, rz); c.add(m); });
    } },
  F: { ojos: '#4d6a3a', labio: '#b0695c', mandibula: 0.28, barbaR: 0.13, bigote: true, barbaColor: (k) => k.pelo,
    perfil: [0.168, 0.17, 0.182, 0.2, 0.218, 0.228, 0.1],
    peinado(c, pelo, k) {
      c.add(malla(new THREE.IcosahedronGeometry(0.055, 1), pelo, [0, 0.285, -0.075]));
      c.add(malla(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 6), mat('#1a1214'), [0, 0.262, -0.06]));
      c.add(malla(new THREE.SphereGeometry(0.128, 10, 6, Math.PI * 1.15, Math.PI * 0.7, Math.PI * 0.3, Math.PI * 0.4), mat(k.pelo, { side: THREE.DoubleSide }), [0, 0.14, -0.004], [1.02, 1.15, 1.04]));
    } },
  G: { ojos: '#2b1a10', labio: '#5e3326', mandibula: 0.33, sonrisa: true, bolsillos: true, franja: '#542F3C', barbaR: 0.124, barbaColor: (k) => k.pelo,
    codoCel: 1.15, perfil: [0.172, 0.176, 0.19, 0.21, 0.228, 0.238, 0.1],
    peinado(c, pelo) {
      for (let i = 0; i < 34; i++) {
        const y = 1 - (i / 33) * 0.95, r = Math.sqrt(Math.max(0, 1 - y * y)), ang = i * 2.39996;
        const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
        if (z > 0.35 && y < 0.55) continue;
        c.add(malla(new THREE.IcosahedronGeometry(0.038, 0), pelo, [x * 0.128, 0.16 + y * 0.135, z * 0.128 - 0.01]));
      }
    } },
};
function deformar(geo, mand) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < 0) { const q = Math.min(1, -y / 0.12); x *= 1 - q * mand; z *= 1 - q * 0.15; }
    if (z > 0.06) z = 0.06 + (z - 0.06) * 0.55;
    p.setXYZ(i, x, y * 1.15, z);
  }
  geo.computeVertexNormals();
  return geo;
}
function cabezaDetallada(c, d, k, piel) {
  const pelo = mat(k.pelo);
  c.add(malla(deformar(new THREE.SphereGeometry(0.12, 12, 10), d.mandibula), piel, [0, 0.14, 0]));
  for (const l of [-1, 1]) c.add(malla(new THREE.IcosahedronGeometry(0.03, 0), piel, [l * 0.118, 0.14, -0.005], [0.45, 1, 0.75]));
  const n = malla(new THREE.ConeGeometry(0.023, 0.06, 4), piel, [0, 0.125, 0.104]); n.rotation.x = Math.PI / 2 + 0.2; c.add(n);
  // ojos (grupo para parpadear + mirada para mover iris y pupila) y cejas móviles
  c.userData.ojos = []; c.userData.cejas = [];
  for (const l of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(l * 0.042, 0.157, 0.084); c.add(o);
    o.add(malla(new THREE.IcosahedronGeometry(0.02, 1), mat('#f3eef0'), [0, 0, 0], [1, 0.72, 0.5]));
    const mir = new THREE.Group(); o.add(mir);
    mir.add(malla(new THREE.IcosahedronGeometry(0.011, 1), mat(d.ojos), [0, 0, 0.009], [1, 1, 0.5]));
    mir.add(malla(new THREE.IcosahedronGeometry(0.0055, 0), mat('#0a0809'), [0, 0, 0.014]));
    c.userData.ojos.push({ l, grupo: o, mirada: mir });
    const ceja = malla(new THREE.BoxGeometry(0.05, 0.012, 0.014), pelo, [l * 0.044, 0.188, 0.09]); ceja.rotation.z = -l * 0.12; c.add(ceja);
    c.userData.cejas.push({ l, m: ceja, baseY: 0.188 });
  }
  if (k.barba) {
    const b = deformar(new THREE.SphereGeometry(d.barbaR, 12, 10, Math.PI / 2 - 1.55, 3.1, Math.PI * 0.52, Math.PI * 0.48), d.mandibula);
    c.add(malla(b, mat(d.barbaColor(k), { side: THREE.DoubleSide }), [0, 0.14, 0.004]));
    if (d.bigote) c.add(malla(new THREE.BoxGeometry(0.07, 0.016, 0.02), mat(d.barbaColor(k)), [0, 0.1, 0.1]));
  }
  // bocas: se muestra una según la expresión
  const labio = mat(d.labio), zb = k.barba ? 0.1 : 0.091, bocas = {};
  const b = new THREE.Group(); b.position.set(0, 0.088, zb); c.add(b);
  bocas.neutra = malla(new THREE.BoxGeometry(0.05, 0.009, 0.012), labio, [0, -0.003, 0]);
  bocas.sonrisa = malla(new THREE.TorusGeometry(0.026, 0.006, 3, 8, Math.PI), labio, [0, 0.006, 0]); bocas.sonrisa.rotation.z = Math.PI;
  bocas.triste = malla(new THREE.TorusGeometry(0.022, 0.006, 3, 8, Math.PI), labio, [0, -0.018, 0]);
  bocas.abierta = new THREE.Group();
  bocas.abierta.add(malla(new THREE.SphereGeometry(0.024, 10, 6), mat('#3a1416'), [0, 0, 0], [1.25, 1, 0.35]));
  bocas.abierta.add(malla(new THREE.BoxGeometry(0.036, 0.007, 0.006), mat('#f5f1ee'), [0, 0.014, 0.006]));
  bocas.o = malla(new THREE.TorusGeometry(0.013, 0.006, 4, 10), labio);
  bocas.o.add(malla(new THREE.CircleGeometry(0.012, 10), mat('#3a1416')));
  for (const m of Object.values(bocas)) { m.visible = false; b.add(m); }
  bocas[d.sonrisa ? 'sonrisa' : 'neutra'].visible = true;
  c.userData.bocas = bocas; c.userData.bocaBase = d.sonrisa ? 'sonrisa' : 'neutra';
  const gorro = malla(new THREE.SphereGeometry(0.128, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.46), pelo, [0, 0.145, -0.006], [1.02, 1.15, 1.04]);
  gorro.rotation.x = -0.38; c.add(gorro);
  d.peinado(c, pelo, k);
  if (k.anteojos) {
    const ne = mat('#0d0d0d', { roughness: 0.35 });
    for (const l of [-1, 1]) c.add(malla(new THREE.TorusGeometry(0.028, 0.004, 4, 12), ne, [l * 0.044, 0.157, 0.104]));
    c.add(malla(new THREE.BoxGeometry(0.03, 0.006, 0.006), ne, [0, 0.162, 0.106]));
    for (const l of [-1, 1]) c.add(malla(new THREE.BoxGeometry(0.006, 0.006, 0.1), ne, [l * 0.072, 0.16, 0.055]));
  }
}
function mano(gr, piel, l) {
  gr.rotation.y = -l * Math.PI / 2;
  gr.add(malla(new THREE.BoxGeometry(0.075, 0.085, 0.035), piel, [0, -0.045, 0]));
  for (let i = 0; i < 4; i++) gr.add(malla(new THREE.BoxGeometry(0.016, i === 0 || i === 3 ? 0.042 : 0.05, 0.018), piel, [-0.027 + i * 0.018, -0.108, 0.004]));
  const p = malla(new THREE.BoxGeometry(0.018, 0.045, 0.02), piel, [l * 0.045, -0.055, 0.012]); p.rotation.z = l * 0.5; gr.add(p);
}
function armarDetallado(k) {
  const d = DETALLE[k.id];
  const g = new THREE.Group();
  const piel = mat(k.piel), pant = mat(k.pantalon), negro = mat(NEGRO_REMERA, { side: THREE.DoubleSide });
  const PS = 0.42, PI_ = 0.4, ZAP = 0.08, caderaY = ZAP + PS + PI_, T0 = 0.05;
  const rig = { caderas: [], hombros: [], cel: null };
  for (const l of [-1, 1]) {
    const cad = new THREE.Group(); cad.position.set(l * 0.095, caderaY, 0); cad.rotation.z = l * 0.03; g.add(cad);
    rig.caderas.push({ l, cad, rod: null });
    const muslo = new THREE.CylinderGeometry(0.092, 0.074, PS, 8); muslo.translate(0, -PS / 2, 0); cad.add(malla(muslo, pant));
    if (d.bolsillos) cad.add(malla(new THREE.BoxGeometry(0.03, 0.12, 0.1), mat(oscurecer(k.pantalon, 0.85)), [l * 0.085, -0.24, 0]));
    const rod = new THREE.Group(); rod.position.y = -PS; cad.add(rod); rig.caderas[rig.caderas.length - 1].rod = rod;
    rod.add(malla(new THREE.IcosahedronGeometry(0.077, 0), pant));
    const tibia = new THREE.CylinderGeometry(0.074, 0.066, PI_, 8); tibia.translate(0, -PI_ / 2, 0); rod.add(malla(tibia, pant));
    rod.add(malla(new THREE.CylinderGeometry(0.07, 0.07, 0.045, 8), mat(oscurecer(k.pantalon, 1.3)), [0, -PI_ + 0.035, 0]));
    const z = new THREE.Group(); z.position.y = -PI_; rod.add(z);
    const suela = k.zapato.toLowerCase() === '#f5f2f3' || k.zapato.toLowerCase() === '#ededed' ? '#ffffff' : '#F5F2F3';
    z.add(malla(new THREE.BoxGeometry(0.125, 0.03, 0.29), mat(suela), [0, -ZAP + 0.015, 0.04]));
    z.add(malla(new THREE.BoxGeometry(0.11, 0.065, 0.2), mat(k.zapato), [0, -ZAP + 0.062, 0]));
    z.add(malla(new THREE.IcosahedronGeometry(0.06, 1), mat(k.zapato), [0, -ZAP + 0.05, 0.105], [0.95, 0.62, 1.1]));
    if (d.franja) z.add(malla(new THREE.BoxGeometry(0.114, 0.022, 0.11), mat(d.franja), [0, -ZAP + 0.055, -0.01]));
    for (let i = 0; i < 3; i++) z.add(malla(new THREE.BoxGeometry(0.055, 0.008, 0.012), mat('#F5F2F3'), [0, -ZAP + 0.097, 0.02 + i * 0.03]));
  }
  g.add(malla(new THREE.CylinderGeometry(0.18, 0.17, 0.14, 10), pant, [0, caderaY + 0.03, 0], [1, 1, 0.62]));
  // todo lo de arriba de la cadera cuelga de "sup" (para inclinar y girar el cuerpo)
  const sup = new THREE.Group(); sup.position.y = caderaY; g.add(sup); rig.sup = sup; rig.supY = caderaY;
  sup.add(malla(new THREE.CylinderGeometry(0.186, 0.186, 0.032, 10), mat('#2a1d17'), [0, 0.085, 0], [1, 1, 0.63]));
  const perfil = (d.perfil || [0.17, 0.172, 0.186, 0.206, 0.224, 0.234, 0.1]).map((r, i) => new THREE.Vector2(r, i * 0.1));
  sup.add(malla(new THREE.LatheGeometry(perfil, SEG, PHI0), mat('#ffffff', { map: texturaTorso(2 * Math.PI * 0.215), side: THREE.DoubleSide }), [0, T0, 0], [1, 1, 0.62]));
  const cuello = malla(new THREE.TorusGeometry(0.1, 0.014, 4, 12), negro, [0, T0 + 0.6, 0], [1, 0.62, 1]); cuello.rotation.x = Math.PI / 2; sup.add(cuello);
  sup.add(malla(new THREE.CylinderGeometry(0.054, 0.062, 0.13, 8), piel, [0, T0 + 0.63, 0]));
  for (const l of [-1, 1]) {
    const h = new THREE.Group(); h.position.set(l * 0.222, T0 + 0.5, 0); h.rotation.z = l * 0.1; sup.add(h);
    h.add(malla(new THREE.IcosahedronGeometry(0.088, 1), negro, [0, 0, 0], [1, 1, 0.85]));
    const manga = new THREE.CylinderGeometry(0.088, 0.083, 0.19, 10, 1, true); manga.translate(0, -0.095, 0); h.add(malla(manga, negro));
    const ruedo = malla(new THREE.TorusGeometry(0.083, 0.008, 3, 10), negro, [0, -0.19, 0]); ruedo.rotation.x = Math.PI / 2; h.add(ruedo);
    const brazo = new THREE.CylinderGeometry(0.056, 0.047, 0.28, 8); brazo.translate(0, -0.14, 0); h.add(malla(brazo, piel));
    const codo = new THREE.Group(); codo.position.y = -0.28; codo.rotation.x = -0.18; h.add(codo);
    codo.add(malla(new THREE.IcosahedronGeometry(0.047, 0), piel));
    const ant = new THREE.CylinderGeometry(0.046, 0.035, 0.25, 8); ant.translate(0, -0.125, 0); codo.add(malla(ant, piel));
    if (k.reloj && l === -1) {
      codo.add(malla(new THREE.CylinderGeometry(0.04, 0.04, 0.026, 10), mat('#0d0d0d'), [0, -0.225, 0]));
      codo.add(malla(new THREE.BoxGeometry(0.034, 0.03, 0.01), mat('#CCDDF1', { emissive: '#0057B8', emissiveIntensity: 0.6 }), [l * 0.04, -0.225, 0]));
    }
    const mu = new THREE.Group(); mu.position.y = -0.25; codo.add(mu);
    mano(mu, piel, l);
    if (l === 1) { rig.cel = celular(mu, [0, -0.085, 0.03]); rig.cel.visible = rig.celFijo = !!k.celular; }
    rig.hombros.push({ l, h, codo, baseY: T0 + 0.5 });
  }
  if (k.auriculares) {
    const a = new THREE.Group(); a.position.set(0, T0 + 0.64, -0.01); sup.add(a);
    const v = malla(new THREE.TorusGeometry(0.105, 0.013, 5, 14, Math.PI), mat('#0d0d0d')); v.rotation.x = -Math.PI / 2; a.add(v);
    for (const l of [-1, 1]) {
      const cop = malla(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 10), mat('#0d0d0d'), [l * 0.108, -0.01, 0.02]); cop.rotation.z = Math.PI / 2; a.add(cop);
      const ar = malla(new THREE.TorusGeometry(0.04, 0.006, 3, 10), mat('#0057B8'), [l * 0.128, -0.01, 0.02]); ar.rotation.y = Math.PI / 2; a.add(ar);
    }
  }
  const cabeza = new THREE.Group(); cabeza.position.y = T0 + 0.66;
  cabezaDetallada(cabeza, d, k, piel);
  sup.add(cabeza); rig.cabeza = cabeza;
  Object.assign(rig, { ojos: cabeza.userData.ojos, cejas: cabeza.userData.cejas, bocas: cabeza.userData.bocas, bocaBase: cabeza.userData.bocaBase });
  g.rig = rig;
  g.scale.setScalar(0.93);
  return g;
}

// ------------------------------------------------------------------
// Expresiones: cada una devuelve la pose del cuerpo y la cara en el segundo t (en bucle).
// Canales del cuerpo (radianes, salvo y / su que son metros):
//   y: rebote · inc X/Y/Z: inclinar el torso (X+ hacia adelante) · cab X/Y/Z: cabeza (X+ mira abajo)
//   por brazo (A = el de la derecha de la pantalla, B = el otro): ab: abrir al costado · fl: levantar
//   hacia adelante · cb: doblar el codo · cz: girar el antebrazo (saludo) · su: subir el hombro
//   por pierna: pf: llevar adelante · rb: doblar la rodilla
// Cara: cejaY (subir) · cejaC (centro arriba = tristeza, negativo = enojo) · ojo / ojoA / ojoB (abrir)
//   mirX / mirY (mirada) · boca: neutra | sonrisa | triste | abierta | o · bocaAbre · cel (mostrar celular)
// ------------------------------------------------------------------
const S = Math.sin, AB = Math.abs, MAX = Math.max;
const BASE = { y: 0, incX: 0, incY: 0, incZ: 0, cabX: 0, cabY: 0, cabZ: 0,
  abA: 0, flA: 0, cbA: 0.18, czA: 0, suA: 0, abB: 0, flB: 0, cbB: 0.18, czB: 0, suB: 0,
  pfA: 0, rbA: 0, pfB: 0, rbB: 0, cejaY: 0, cejaC: 0, ojo: 1, ojoA: 1, ojoB: 1, mirX: 0, mirY: 0, bocaAbre: 0.6 };
const respira = (t) => S(t * 2) * 0.006;

export const EXPRESIONES = [
  { id: 'reposo', nombre: 'Reposo', texto: 'Respira, parpadea y mira alrededor.', pose: (t, k) => ({
    y: respira(t), cabY: S(t * 0.6) * 0.14, cabX: S(t * 0.4) * 0.03, mirX: S(t * 0.6) * 0.003,
    flA: k.celular ? 0.2 : S(t * 1.4) * 0.04, cbA: k.celular ? 1.15 : 0.18, flB: -S(t * 1.4) * 0.04 }) },
  { id: 'saludar', nombre: 'Saludar', texto: 'Levanta la mano y saluda sonriendo.', pose: (t) => ({
    y: respira(t), abA: 2.45, flA: 0.25, cbA: 0.55, czA: S(t * 8) * 0.5, incZ: -0.04, cabZ: 0.1, cabY: 0.08,
    boca: 'sonrisa', cejaY: 0.006 }) },
  { id: 'festejar', nombre: 'Festejar', texto: 'Salta con los brazos arriba: ¡lo logró!', pose: (t) => {
    const s = AB(S(t * 5.5)); return {
      y: s * 0.13, rbA: (1 - s) * 0.5, rbB: (1 - s) * 0.5, pfA: (1 - s) * 0.25, pfB: (1 - s) * 0.25, incX: (1 - s) * 0.08,
      abA: 2.55 + S(t * 11) * 0.12, abB: 2.55 + S(t * 11 + 1) * 0.12, cbA: 0.35, cbB: 0.35, cabX: -0.15,
      boca: 'abierta', bocaAbre: 0.85, cejaY: 0.012, ojo: 0.8 }; } },
  { id: 'sorpresa', nombre: 'Sorpresa', texto: 'Se echa para atrás con las manos a la cara.', pose: (t) => ({
    y: respira(t), incX: -0.12, cabX: -0.12 + S(t * 18) * 0.008,
    flA: 0.65, abA: 0.2, cbA: 2.2, flB: 0.65, abB: 0.2, cbB: 2.2,
    cejaY: 0.022, ojo: 1.35, boca: 'o' }) },
  { id: 'pensar', nombre: 'Pensar', texto: 'Mano en el mentón, mira para arriba.', pose: (t) => ({
    y: respira(t), flA: 0.95, abA: -0.2, cbA: 2.35, flB: 0.55, abB: -0.35, cbB: 1.55,
    cabZ: 0.14, cabX: -0.12, cabY: S(t * 0.5) * 0.06, mirX: 0.004, mirY: 0.004, cejaY: 0.006, cejaC: 0.15 }) },
  { id: 'senalar', nombre: 'Señalar', texto: 'Apunta a algo con seguridad.', pose: (t) => ({
    y: respira(t), flA: 1.45 + S(t * 3) * 0.04, abA: 0.4, cbA: 0.05, incY: 0.18, cabY: 0.35,
    mirX: 0.004, boca: 'sonrisa', cejaY: 0.004 }) },
  { id: 'explicar', nombre: 'Explicar', texto: 'Habla y gesticula con las dos manos.', pose: (t) => ({
    y: respira(t), flA: 0.55 + S(t * 2.6) * 0.25, cbA: 1.45 + S(t * 2.6) * 0.3, abA: 0.2,
    flB: 0.55 + S(t * 2.6 + Math.PI) * 0.25, cbB: 1.45 + S(t * 2.6 + Math.PI) * 0.3, abB: 0.2,
    cabY: S(t * 1.3) * 0.15, cabX: S(t * 2.6) * 0.04, incY: S(t * 1.3) * 0.06,
    boca: 'abierta', bocaAbre: 0.25 + AB(S(t * 9)) * 0.6, cejaY: MAX(0, S(t * 2.6)) * 0.008 }) },
  { id: 'reir', nombre: 'Reírse', texto: 'Carcajada: se tienta y se agarra la panza.', pose: (t) => ({
    y: AB(S(t * 14)) * 0.012, incX: -0.08 + S(t * 14) * 0.025, cabX: -0.25,
    flA: 0.45, cbA: 1.6, abA: -0.1, flB: 0.45, cbB: 1.6, abB: -0.1,
    boca: 'abierta', bocaAbre: 0.9, ojo: 0.25, cejaY: 0.008 }) },
  { id: 'triste', nombre: 'Triste', texto: 'Cabeza baja y hombros caídos.', pose: (t) => ({
    y: S(t * 1.2) * 0.004, incX: 0.12, cabX: 0.35, flA: 0.1, flB: 0.1, abA: -0.05, abB: -0.05,
    cejaC: 0.45, ojo: 0.75, mirY: -0.004, boca: 'triste' }) },
  { id: 'enojado', nombre: 'Enojado', texto: 'Ceño fruncido, puños y "no" con la cabeza.', pose: (t) => ({
    y: respira(t), incX: 0.06, cabY: S(t * 7) * 0.18, cabX: 0.06, abA: 0.3, abB: 0.3, cbA: 0.5, cbB: 0.5, flA: 0.1, flB: 0.1,
    cejaC: -0.55, cejaY: -0.005, boca: 'triste', ojo: 0.85 }) },
  { id: 'nose', nombre: 'No sé', texto: 'Se encoge de hombros con las palmas arriba.', pose: (t) => {
    const k = (S(t * 2.2) + 1) / 2; return {
      y: respira(t), suA: 0.05 * k, suB: 0.05 * k, abA: 0.45, abB: 0.45, flA: 0.25, flB: 0.25, cbA: 1.4, cbB: 1.4,
      cabZ: 0.2 * k, cejaY: 0.015 * k, boca: 'neutra' }; } },
  { id: 'bailar', nombre: 'Bailar', texto: 'Se mueve al ritmo con los brazos.', pose: (t) => {
    const b = S(t * 5); return {
      y: AB(b) * 0.04, incZ: b * 0.12, cabZ: -b * 0.15, abA: 0.8 + b * 0.5, abB: 0.8 - b * 0.5, cbA: 1.3, cbB: 1.3,
      pfA: MAX(0, b) * 0.3, rbA: MAX(0, b) * 0.4, pfB: MAX(0, -b) * 0.3, rbB: MAX(0, -b) * 0.4, boca: 'sonrisa' }; } },
  { id: 'caminar', nombre: 'Caminar', texto: 'Camina en el lugar, brazos que acompañan.', pose: (t) => {
    const p = S(t * 5); return {
      y: AB(Math.cos(t * 5)) * 0.025, pfA: p * 0.45, pfB: -p * 0.45, rbA: MAX(0, -p) * 0.7, rbB: MAX(0, p) * 0.7,
      flA: -p * 0.35, flB: p * 0.35, cbA: 0.3, cbB: 0.3, incX: 0.04, incY: p * 0.05 }; } },
  { id: 'celular', nombre: 'Mirar el celular', texto: 'Mira el teléfono y sonríe.', pose: (t) => ({
    y: respira(t), cel: true, flA: 0.75, abA: -0.15, cbA: 1.55, flB: 0.35, abB: -0.2, cbB: 1.3,
    cabX: 0.35, mirY: -0.005, boca: 'sonrisa', cejaY: S(t * 0.8) > 0.7 ? 0.01 : 0 }) },
  { id: 'guinar', nombre: 'Guiño', texto: 'Guiña un ojo y te apunta: "vos".', pose: (t) => {
    const g = t % 2.6 > 0.8 && t % 2.6 < 1.7; return {
      y: respira(t), ojoA: g ? 0.06 : 1, flA: 1.25, abA: 0.25, cbA: 0.25, cabZ: g ? 0.12 : 0.05, boca: 'sonrisa', cejaY: g ? 0.006 : 0 }; } },
];

// aplica una pose (ya suavizada) al esqueleto
function aplicar(pj, P, parpadeo) {
  const rig = pj?.rig;
  if (!rig) return;
  pj.position.y = P.y; // el rebote mueve todo el cuerpo (pies incluidos)
  rig.sup.rotation.set(P.incX, P.incY, P.incZ);
  for (const c of rig.caderas) {
    const s = c.l > 0 ? 'A' : 'B';
    c.cad.rotation.x = -P['pf' + s];
    if (c.rod) c.rod.rotation.x = P['rb' + s];
  }
  for (const b of rig.hombros) {
    const s = b.l > 0 ? 'A' : 'B';
    b.h.rotation.set(-P['fl' + s], 0, b.l * (0.1 + P['ab' + s]));
    b.h.position.y = b.baseY + P['su' + s];
    if (b.codo) { b.codo.rotation.x = -P['cb' + s]; b.codo.rotation.z = b.l * P['cz' + s]; }
  }
  rig.cabeza.rotation.set(P.cabX, P.cabY, P.cabZ);
  for (const o of rig.ojos || []) {
    const s = o.l > 0 ? 'A' : 'B';
    o.grupo.scale.y = MAX(0.05, P.ojo * P['ojo' + s] * parpadeo);
    o.grupo.scale.x = o.grupo.scale.z = Math.min(1.3, MAX(0.9, P.ojo));
    o.mirada.position.set(P.mirX, P.mirY, 0);
  }
  for (const c of rig.cejas || []) { c.m.position.y = c.baseY + P.cejaY; c.m.rotation.z = -c.l * (0.12 + P.cejaC); }
  if (rig.bocas) {
    const cual = P.boca || rig.bocaBase;
    for (const [n, m] of Object.entries(rig.bocas)) m.visible = n === cual;
    if (cual === 'abierta') rig.bocas.abierta.scale.set(1, MAX(0.15, P.bocaAbre), 1);
  }
  if (rig.cel) rig.cel.visible = !!(P.cel || rig.celFijo);
}

function liberar(obj) {
  obj.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach((m) => { m.map?.dispose(); m.dispose(); });
  });
}

// ------------------------------------------------------------------
// Visor: escenario oscuro con luz de la marca, se gira arrastrando y se acerca con la rueda
// ------------------------------------------------------------------
export async function montarPersonaje(contenedor, inicial) {
  THREE = THREE || await import('./vendor/three-0.160.0.module.min.js');
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.domElement.setAttribute('aria-label', 'Vista 3D del personaje: arrastrá para girarlo');
  contenedor.append(r.domElement);

  const esc = new THREE.Scene();
  esc.background = new THREE.Color('#1D1519');
  esc.fog = new THREE.Fog('#1D1519', 5, 11);
  esc.add(new THREE.HemisphereLight(0xffffff, 0x2a1d23, 1.1));
  const key = new THREE.DirectionalLight(0xfff4ec, 2.4); key.position.set(2, 3.2, 3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2.5, bottom: -0.5 });
  esc.add(key);
  const borde = new THREE.DirectionalLight(0x3d8bff, 3.2); borde.position.set(-3, 2.2, -2.5); esc.add(borde);
  const ciruela = new THREE.DirectionalLight(0xb0607c, 2.2); ciruela.position.set(3, 1.2, -3); esc.add(ciruela);
  const piso = new THREE.Mesh(new THREE.CircleGeometry(1.1, 6), mat('#2a2025')); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; esc.add(piso);

  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  let dist = 4.4, giro = 0.35, alto = 1.35, auto = true, pj = null;
  const objetivo = new THREE.Vector3(0, 0.95, 0);
  function ubicarCamara() { cam.position.set(Math.sin(giro) * dist, alto, Math.cos(giro) * dist); cam.lookAt(objetivo); }

  let arrastre = null;
  r.domElement.addEventListener('pointerdown', (ev) => { auto = false; arrastre = { x: ev.clientX, y: ev.clientY, g: giro, a: alto }; r.domElement.setPointerCapture(ev.pointerId); });
  r.domElement.addEventListener('pointermove', (ev) => {
    if (!arrastre) return;
    giro = arrastre.g - (ev.clientX - arrastre.x) * 0.01;
    alto = Math.min(2.6, Math.max(0.4, arrastre.a + (ev.clientY - arrastre.y) * 0.006));
  });
  const soltar = () => { arrastre = null; };
  r.domElement.addEventListener('pointerup', soltar); r.domElement.addEventListener('pointercancel', soltar);
  r.domElement.addEventListener('wheel', (ev) => { ev.preventDefault(); dist = Math.min(7, Math.max(1.4, dist * (ev.deltaY > 0 ? 1.08 : 0.93))); }, { passive: false });
  r.domElement.addEventListener('dblclick', () => { auto = true; });

  function medir() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  const obs = new ResizeObserver(medir); obs.observe(contenedor); medir();

  let k = inicial;
  function poner(nuevo) {
    k = nuevo;
    if (pj) { esc.remove(pj); liberar(pj); }
    pj = k.elaborado ? armarDetallado(k) : armarSimple(k);
    esc.add(pj);
    aplicar(pj, actual, 1);
  }

  // estado de la animación: la pose actual se acerca suave a la de la expresión elegida
  const actual = { ...BASE };
  let expr = EXPRESIONES[0], tExpr = 0, velocidad = 1, secuencia = false, tSec = 0, alCambiar = null;
  const DUR_SEC = 4.5;
  poner(inicial);

  const reloj = new THREE.Clock();
  let cuadro = 0, vivo = true;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function animar() {
    if (!vivo) return;
    cuadro = requestAnimationFrame(animar);
    const real = reloj.getDelta(), dt = Math.min(0.05, real), t = reloj.elapsedTime;
    if (auto && !quieto) giro += 0.004;
    if (pj) {
      tExpr += dt * (quieto ? 0 : velocidad);
      if (secuencia) {
        tSec += Math.min(real, 1); // tiempo real: no depende de los cuadros por segundo
        if (tSec > DUR_SEC) {
          tSec = 0; tExpr = 0;
          const i = (EXPRESIONES.indexOf(expr) + 1) % EXPRESIONES.length;
          expr = EXPRESIONES[i]; alCambiar?.(expr.id);
        }
      }
      const meta = { ...BASE, ...expr.pose(tExpr, k) };
      const f = 1 - Math.exp(-dt * 11 * MAX(0.5, velocidad));
      for (const c in BASE) actual[c] += (meta[c] - actual[c]) * f;
      actual.boca = meta.boca; actual.cel = meta.cel;
      const fase = t % 3.7, parpadeo = fase < 0.14 ? 1 - S(fase / 0.14 * Math.PI) * 0.95 : 1;
      aplicar(pj, actual, quieto ? 1 : parpadeo);
    }
    ubicarCamara();
    r.render(esc, cam);
  })();

  return {
    actualizar: poner,
    // expresiones
    expresion(id) { const e = EXPRESIONES.find((x) => x.id === id); if (e) { expr = e; tExpr = 0; tSec = 0; } },
    velocidad(v) { velocidad = v; },
    secuencia(on, cb) { secuencia = on; tSec = 0; alCambiar = cb || null; },
    camara({ giro: gi, alto: al, dist: di, auto: au } = {}) {
      if (gi != null) giro = gi; if (al != null) alto = al; if (di != null) dist = di; if (au != null) auto = au;
    },
    // Foto del personaje (PNG) para descargar o usar de referencia
    foto: () => r.domElement.toDataURL('image/png'),
    frente: () => { auto = false; giro = 0; alto = 1.35; dist = 4.4; },
    cerrar() {
      vivo = false; cancelAnimationFrame(cuadro); obs.disconnect();
      if (pj) liberar(pj);
      r.dispose(); r.forceContextLoss?.(); r.domElement.remove();
    },
  };
}

// ------------------------------------------------------------------
// Para escenas (videos de motion/): armar personajes sueltos y posarlos.
// La pose es un objeto con los canales de BASE (los que falten quedan en reposo).
// ------------------------------------------------------------------
export async function cargarMotor() {
  THREE = THREE || await import('./vendor/three-0.160.0.module.min.js');
  return THREE;
}
export function crearPersonaje(k) {
  const base = PERSONAJES.find((p) => p.id === k.id) || PERSONAJES[0];
  const c = { ...base, ...k };
  return c.elaborado ? armarDetallado(c) : armarSimple(c);
}
export function posar(pj, pose = {}, parpadeo = 1) { aplicar(pj, { ...BASE, ...pose }, parpadeo); }
export function poseDeExpresion(id, t = 0, k = {}) {
  const e = EXPRESIONES.find((x) => x.id === id) || EXPRESIONES[0];
  return { ...BASE, ...e.pose(t, k) };
}
export const POSE_BASE = BASE;
