/* Las flechas del logo en 3D. Identidad de Vectyo desde el 2026-12-28: el color cambia, las flechas quedan.
   Lo usan la portada (en vivo, assets/portada.js) y _fuente/flechas.py (imágenes fijas).
   Medidas en píxeles: en z = 0, una unidad es un píxel del lienzo; (0,0) es el centro.
   Modelado v2: esquinas redondeadas, canto curvo, dos piezas separadas, sombras propias y estudio con luces en degradé. */
import * as THREE from "./vendor/three-0.160.0.module.min.js";
export { THREE };

// Tono "neutro" (Khronos PBR Neutral): los colores salen como se eligieron y los brillos no se queman.
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  `vec3 CustomToneMapping( vec3 color ) {
    const float C = 0.8 - 0.04; const float D = 0.15;
    color *= toneMappingExposure;
    float x = min( color.r, min( color.g, color.b ) );
    color -= x < 0.08 ? x - 6.25 * x * x : 0.04;
    float p = max( color.r, max( color.g, color.b ) );
    if ( p < C ) return color;
    float d = 1. - C, n = 1. - d * d / ( p + d - C );
    color *= n / p;
    return mix( color, vec3( n ), 1. - 1. / ( D * ( p - n ) + 1. ) );
  }`);

/* Contornos del logo oficial (viewBox 113×90). */
const A = [[0, 0], [40, 0], [77, 45], [40, 90], [0, 90], [37, 45]];
const HUECO = [[51.5, 45], [22.72, 80], [33.72, 80], [62.5, 45], [33.72, 10], [22.72, 10]];
const B = [[52, 0], [76, 0], [113, 45], [76, 90], [52, 90], [89, 45]];

/** Contorno con las esquinas redondeadas por un arco de radio r. */
function redondo(pts, r, pasos = 8) {
  const p = pts.map(([x, y]) => new THREE.Vector2(x - 56.5, 45 - y)), n = p.length, out = [];
  p.forEach((v, i) => {
    const u = p[(i + n - 1) % n].clone().sub(v), w = p[(i + 1) % n].clone().sub(v), lu = u.length(), lw = w.length();
    u.divideScalar(lu); w.divideScalar(lw);
    const medio = Math.acos(THREE.MathUtils.clamp(u.dot(w), -1, 1)) / 2;
    const t = Math.min(r / Math.tan(medio), lu * .45, lw * .45), rr = t * Math.tan(medio);
    const c = v.clone().add(u.clone().add(w).normalize().multiplyScalar(rr / Math.sin(medio)));
    const a = v.clone().addScaledVector(u, t).sub(c), b = v.clone().addScaledVector(w, t).sub(c);
    const a0 = Math.atan2(a.y, a.x); let d = Math.atan2(b.y, b.x) - a0;
    if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    for (let k = 0; k <= pasos; k++) out.push(new THREE.Vector2(c.x + rr * Math.cos(a0 + d * k / pasos), c.y + rr * Math.sin(a0 + d * k / pasos)));
  });
  return out;
}

/** Normales suaves: promedia las caras vecinas (por área) salvo en ángulos marcados. */
function suavizar(g, corte = .62) {
  const p = g.attributes.position, n = p.count, caras = [], por = new Map(), clave = new Array(n);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const f = b.clone().sub(a).cross(c.clone().sub(a)); caras.push({ f, u: f.clone().normalize() });
    for (let k = 0; k < 3; k++) {
      const q = clave[i + k] = [p.getX(i + k), p.getY(i + k), p.getZ(i + k)].map((v) => Math.round(v * 500)).join();
      if (!por.has(q)) por.set(q, []); por.get(q).push(i / 3);
    }
  }
  const N = new Float32Array(n * 3), s = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const u = caras[(i / 3) | 0].u; s.set(0, 0, 0);
    for (const j of por.get(clave[i])) if (caras[j].u.dot(u) > corte) s.add(caras[j].f);
    s.normalize();
    // cara apenas abombada: el reflejo recorre la pieza en vez de verse liso
    const q = Math.abs(s.z) * .0042; s.x += p.getX(i) * q; s.y += p.getY(i) * q;
    s.toArray(N, i * 3);
  }
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  return g;
}

const hechas = new Map();
/** Las dos piezas del logo: [la hueca, la llena]. Se arman una vez por espesor. */
export function piezas(fondo = 24) {
  if (hechas.has(fondo)) return hechas.get(fondo);
  const canto = Math.min(1.9, fondo * .25);
  const extruir = (s) => {
    const g = new THREE.ExtrudeGeometry(s, { depth: fondo - canto * 2, bevelEnabled: true, bevelThickness: canto, bevelSize: 1.3, bevelOffset: -1.3, bevelSegments: 8 });
    g.translate(0, 0, canto - fondo / 2);
    return suavizar(g);
  };
  const a = new THREE.Shape(redondo(A, 1.7)); a.holes.push(new THREE.Path(redondo(HUECO, .9)));
  const r = [extruir(a), extruir(new THREE.Shape(redondo(B, 1.7)))];
  hechas.set(fondo, r);
  return r;
}

export function material({ color = "#2f6bff", metal = .35, rough = .24, iris = 0, luz = 1 } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color, metalness: metal, roughness: rough, clearcoat: 1, clearcoatRoughness: .06, iridescence: iris, envMapIntensity: luz,
  });
}

/** Estudio de fotos: paneles de luz con borde difuso sobre un cuarto en degradé. */
function estudio(r) {
  const e = new THREE.Scene(), malla = (g, frag, u) => {
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: u,
      vertexShader: "varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec2 vU; varying vec3 vP; uniform float i; void main(){" + frag + "}" }));
    e.add(m); return m;
  };
  malla(new THREE.SphereGeometry(40, 48, 32), "float y = normalize(vP).y; gl_FragColor = vec4(mix(vec3(.13,.135,.16), vec3(.5,.52,.57), smoothstep(-.6, 1., y)), 1.);", {});
  const panel = (w, h, x, y, z, i) => {
    const m = malla(new THREE.PlaneGeometry(w, h),
      "vec2 d = smoothstep(vec2(0.), vec2(.28), vU) * smoothstep(vec2(0.), vec2(.28), 1. - vU); gl_FragColor = vec4(vec3(i), d.x * d.y);", { i: { value: i } });
    m.position.set(x, y, z); m.lookAt(0, 0, 0);
  };
  panel(16, 6, -2, 11, 4, 5.5);     // techo: luz principal
  panel(6, 14, -10, 3, 7, 3.4);     // ventana izquierda
  panel(2.4, 18, 12, 0, 1, 8);    // filo derecho
  panel(9, 12, 12, -3, 5, 1.1);     // relleno del costado
  panel(1.1, 16, 7.4, 0, 9, 13);    // línea que dibuja la arista
  panel(18, 3, 0, -10, 5, .9);      // rebote del piso
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(e, .02).texture;
  p.dispose();
  return t;
}

export function escena(canvas, { fijo = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: fijo, powerPreference: "high-performance" });
  r.toneMapping = THREE.CustomToneMapping; r.toneMappingExposure = 1;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene();
  s.environment = estudio(r);
  const cam = new THREE.PerspectiveCamera(30, 1, 10, 20000);
  const sol = new THREE.DirectionalLight(0xffffff, 2);
  sol.castShadow = true; sol.shadow.mapSize.setScalar(fijo ? 2048 : 1024); s.add(sol, sol.target);
  let lado = 1000;
  const apuntar = (x = -.75, y = 1.15, z = 1.25) => sol.position.set(x, y, z).normalize().multiplyScalar(lado * 2);
  const tamano = (w, h, dpr) => {
    r.setPixelRatio(dpr); r.setSize(w, h, false);
    cam.aspect = w / h; cam.position.z = h / 2 / Math.tan(Math.PI / 12); cam.updateProjectionMatrix();
    lado = Math.max(w, h); apuntar();
    const c = sol.shadow.camera; c.left = c.bottom = -lado * .72; c.right = c.top = lado * .72; c.near = lado * .5; c.far = lado * 4;
    c.updateProjectionMatrix(); sol.shadow.normalBias = lado / 700; sol.shadow.bias = -.0006;
  };
  return { r, s, cam, sol, tamano, apuntar, dibujar: () => r.render(s, cam) };
}

/** Una flecha: ancho en píxeles, giro en radianes. Es un grupo con las dos piezas; material en .userData.mat */
export function flecha({ x = 0, y = 0, z = 0, ancho = 400, giro = [-.18, -.55, .1], fondo = 24, mat = null, ...m }) {
  const g = new THREE.Group(), mt = mat || material(m);
  for (const p of piezas(fondo)) { const k = new THREE.Mesh(p, mt); k.castShadow = k.receiveShadow = true; g.add(k); }
  g.userData.mat = mt;
  g.scale.setScalar(ancho / 113); g.position.set(x, y, z); g.rotation.set(...giro);
  return g;
}

/** Foto fija: promedia muchas tomas moviendo la luz (sombras blandas de verdad) y el encuadre (bordes limpios). */
export function foto(e, w, h, tomas = 40) {
  const suma = new Float32Array(w * h * 4), c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true });
  for (let i = 0; i < tomas; i++) {
    const a = i * 2.39996, d = Math.sqrt((i + .5) / tomas);
    e.apuntar(-.75 + Math.cos(a) * d * .62, 1.15 + Math.sin(a) * d * .55, 1.25);
    e.cam.setViewOffset(w, h, (i * .618) % 1 - .5, (i * .7549) % 1 - .5, w, h);
    e.dibujar(); x.clearRect(0, 0, w, h); x.drawImage(e.r.domElement, 0, 0, w, h);
    const p = x.getImageData(0, 0, w, h).data;
    for (let k = 0; k < p.length; k += 4) { const q = p[k + 3] / 255; suma[k] += p[k] * q; suma[k + 1] += p[k + 1] * q; suma[k + 2] += p[k + 2] * q; suma[k + 3] += q; }
  }
  const o = x.createImageData(w, h);
  for (let k = 0; k < suma.length; k += 4) { const q = suma[k + 3] || 1; o.data[k] = suma[k] / q; o.data[k + 1] = suma[k + 1] / q; o.data[k + 2] = suma[k + 2] / q; o.data[k + 3] = suma[k + 3] / tomas * 255; }
  x.putImageData(o, 0, 0);
  return c.toDataURL("image/png");
}
