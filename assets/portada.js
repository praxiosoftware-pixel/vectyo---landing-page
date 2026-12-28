/* Portada: la flecha en 3D, en vivo, y el color de la página. Cada tono gira la flecha y pinta todo el inicio.
   Sin WebGL queda la imagen fija; con movimiento reducido no gira ni rota sola. */
const raiz = document.documentElement;
const caja = document.querySelector("[data-flecha]");
const botones = [...document.querySelectorAll("[data-tono]")];
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TONOS = {
  cobalto: ["#ffffff", 0], naranja: ["#ffffff", 0], lima: ["#101218", .6],
  petroleo: ["#3be4dc", .2], rojo: ["#ffe9e6", 0], amarillo: ["#2560f5", .35],
};
let actual = "cobalto", viva = null, reloj = 0, elegido = false;

function pintar(tono) {
  raiz.classList.remove("t-" + actual); raiz.classList.add("t-" + tono); actual = tono;
  botones.forEach((b) => b.setAttribute("aria-pressed", b.dataset.tono === tono));
  if (viva) viva.tono(tono);
}
function seguir() {
  clearTimeout(reloj);
  if (QUIETO || elegido || document.hidden || scrollY > innerHeight * .6) return;
  reloj = setTimeout(() => {
    const n = botones.findIndex((b) => b.dataset.tono === actual);
    pintar(botones[(n + 1) % botones.length].dataset.tono); seguir();
  }, 6000);
}
botones.forEach((b) => b.addEventListener("click", () => { elegido = true; clearTimeout(reloj); pintar(b.dataset.tono); }));
document.addEventListener("visibilitychange", seguir);
let arriba = true;
addEventListener("scroll", () => { const a = scrollY < innerHeight * .6; if (a !== arriba) { arriba = a; seguir(); } }, { passive: true });

async function encender() {
  const { THREE, escena, flecha } = await import("./flechas.js");
  const canvas = document.createElement("canvas");
  caja.appendChild(canvas);
  const e = escena(canvas);
  const grande = flecha({ ancho: 1, fondo: 30, color: TONOS[actual][0], metal: TONOS[actual][1], rough: .26 }), mat = grande.userData.mat;
  e.s.add(grande);
  // satélites: x, y, tamaño, velocidad (fracciones de la flecha grande)
  const chicas = [[-.5, .46, .13, .7], [.5, -.5, .2, 1.1], [-.4, -.52, .09, .9], [.56, .5, .1, .8]].map(([x, y, t, v], i) => {
    const m = flecha({ ancho: 1, fondo: 26, mat });
    m.children.forEach((c) => { c.castShadow = c.receiveShadow = false; });
    m.userData = { x, y, t, v, f: i * 1.7 }; e.s.add(m); return m;
  });
  let W, H, ancho, cx, cy, movil, nitidez = Math.min(Math.max(devicePixelRatio, 1.5), 2), cuadros = 0, suma = 0;
  const medir = () => {
    W = caja.clientWidth; H = caja.clientHeight; movil = innerWidth <= 760;
    e.tamano(W, H, nitidez);
    ancho = movil ? Math.min(W * .56, H * .62) : Math.min(W * .39, H * .82);
    cx = movil ? W * .06 : W * .255; cy = movil ? -H * .07 : H * .05;
    if (QUIETO && viva) cuadro(0);
  };
  const color = new THREE.Color(TONOS[actual][0]); let metal = TONOS[actual][1];
  let giro = QUIETO ? 0 : -Math.PI * 1.6, destino = 0, mx = 0, my = 0, px = 0, py = 0, corre = false, antes = 0;
  function cuadro(ms) {
    const s = ms / 1000, dt = Math.min(.05, s - antes || .016); antes = s;
    const k = QUIETO ? 1 : 1 - Math.exp(-dt * 3.2);
    giro += (destino - giro) * k; px += (mx - px) * k; py += (my - py) * k;
    mat.color.lerp(color, k); mat.metalness += (metal - mat.metalness) * k;
    // al girar, las dos piezas se separan y vuelven a encajar
    const abre = QUIETO ? 0 : Math.sin(Math.min(1, Math.abs(destino - giro) / (Math.PI * 2)) * Math.PI);
    grande.children[0].position.set(-abre * 9, 0, -abre * 8); grande.children[1].position.set(abre * 13, 0, abre * 14);
    const b = scrollY / Math.max(1, H), flota = QUIETO ? 0 : Math.sin(s * .9);
    grande.scale.setScalar(ancho / 113);
    grande.position.set(cx + b * W * .22, cy + flota * H * .012 + b * H * .3, 0);
    grande.rotation.set(-.18 + py * .22 + flota * .02, -.55 + giro + px * .4 + b * 1.3, .1 + b * .15);
    for (const m of chicas) {
      const { x, y, t, v, f } = m.userData;
      m.visible = innerWidth > 1100 || y > 0;
      m.scale.setScalar(ancho * t / 113);
      m.position.set(cx + x * ancho * 1.05 + px * 40 * v + b * W * .3 * v, cy + y * ancho * 1.05 + (QUIETO ? 0 : Math.sin(s * v + f) * 12) - py * 30 * v + b * H * .5 * v, 60 * v);
      m.rotation.set(-.18 + py * .3, -.55 + giro * v + px * .5, .1);
    }
    e.dibujar();
  }
  // si el equipo no llega a ~45 cuadros por segundo, baja la nitidez de a un escalón
  let ultimo = 0;
  const medirRitmo = (ms) => {
    const d = ms - ultimo; ultimo = ms; if (d > 200) return;
    suma += d; if (++cuadros < 45) return;
    if (suma / cuadros > 22 && nitidez > 1) { nitidez = Math.max(1, nitidez - .5); medir(); }
    cuadros = suma = 0;
  };
  const bucle = (ms) => { if (!corre) return; medirRitmo(ms); cuadro(ms); requestAnimationFrame(bucle); };
  medir(); new ResizeObserver(medir).observe(caja);
  viva = { tono(t) { color.set(TONOS[t][0]); metal = TONOS[t][1]; if (QUIETO) cuadro(0); else destino += Math.PI * 2; } };
  cuadro(performance.now()); caja.classList.add("is-viva");
  if (QUIETO) return;
  addEventListener("pointermove", (ev) => { mx = ev.clientX / innerWidth * 2 - 1; my = ev.clientY / innerHeight * 2 - 1; }, { passive: true });
  new IntersectionObserver(([x]) => { const va = x.isIntersecting; if (va && !corre) { corre = true; requestAnimationFrame(bucle); } corre = va; }).observe(caja);
}
if (caja) { pintar(actual); encender().catch(() => {}); seguir(); }
