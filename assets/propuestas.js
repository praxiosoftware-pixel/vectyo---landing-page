/* Portada: las propuestas del sector pasan como slides en la pantalla de la notebook de la foto.
   La lista (propuestas/lista.json) la arma _fuente/armar_slides.py. Orden siempre al azar. */
(() => {
  const foto = document.querySelector(".hero--foto .hero__foto");
  const img = foto && foto.querySelector("img");
  if (!img) return;

  const BASE = new URL("propuestas/", document.currentScript.src);
  const DURA = 5000;
  const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 1280, H = 880;
  // Esquinas de la pantalla en hero-escena.jpg (2400×1350): arriba izq, arriba der, abajo der, abajo izq
  const ESQUINAS = [[1476.5, 586], [2062.5, 607], [2012, 1045.5], [1419, 986.5]];

  const pantalla = document.createElement("div");
  pantalla.className = "notebook";
  pantalla.setAttribute("aria-hidden", "true");
  pantalla.innerHTML = '<span class="notebook__camara"></span>';
  foto.appendChild(pantalla);

  /* ---------- La pantalla sigue a la foto (object-fit: cover) con su perspectiva ---------- */
  function resolver(A, b) { // Gauss
    for (let i = 0; i < b.length; i++) {
      let max = i;
      for (let f = i + 1; f < b.length; f++) if (Math.abs(A[f][i]) > Math.abs(A[max][i])) max = f;
      [A[i], A[max]] = [A[max], A[i]]; [b[i], b[max]] = [b[max], b[i]];
      for (let f = i + 1; f < b.length; f++) {
        const k = A[f][i] / A[i][i];
        for (let c = i; c < b.length; c++) A[f][c] -= k * A[i][c];
        b[f] -= k * b[i];
      }
    }
    const x = [];
    for (let i = b.length - 1; i >= 0; i--) {
      let s = b[i];
      for (let c = i + 1; c < b.length; c++) s -= A[i][c] * x[c];
      x[i] = s / A[i][i];
    }
    return x;
  }

  function ubicar() {
    // En el celular la portada usa otra foto (sin notebook)
    const hay = img.currentSrc.includes("hero-escena") && img.naturalWidth;
    pantalla.hidden = !hay;
    if (!hay) return;
    const cw = img.clientWidth, ch = img.clientHeight;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const [px, py] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const dx = (cw - img.naturalWidth * s) * px, dy = (ch - img.naturalHeight * s) * py;
    const k = img.naturalWidth / 2400;
    const destino = ESQUINAS.map(([x, y]) => [dx + x * k * s, dy + y * k * s]);
    const A = [], b = [];
    [[0, 0], [W, 0], [W, H], [0, H]].forEach(([x, y], i) => {
      const [u, v] = destino[i];
      A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); b.push(v);
    });
    const [a, b2, c, d, e, f, g, h] = resolver(A, b);
    pantalla.style.transform = `matrix3d(${a},${d},0,${g},${b2},${e},0,${h},0,0,1,0,${c},${f},0,1)`;
  }

  /* ---------- Slides ---------- */
  const escapar = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const fuentes = new Set();
  function pedirFuente(f) {
    const eje = f.italica ? `ital,wght@0,${f.peso};1,${f.peso}` : `wght@${f.peso}`;
    const url = `https://fonts.googleapis.com/css2?family=${f.familia.replace(/ /g, "+")}:${eje}&display=swap`;
    if (fuentes.has(url)) return;
    fuentes.add(url);
    document.head.insertAdjacentHTML("beforeend", `<link rel="stylesheet" href="${url}">`);
  }

  const imagen = (nombre, clase) => `<img class="${clase}" src="${new URL(nombre, BASE)}" alt="">`;

  function crear(s) {
    const el = document.createElement("div");
    el.className = `slide slide--${s.tipo}`;
    if (s.tipo === "web") {
      el.innerHTML = imagen(s.img, "slide__web");
    } else {
      pedirFuente(s.fuente);
      el.style.cssText = `--f:${s.fondo};--t:${s.texto};--a:${s.acento};--fam:'${s.fuente.familia}';--peso:${s.fuente.peso}`;
      if (s.fuente.mayusculas) el.classList.add("slide--mayus");
      const lineas = s.titulo.split("\n").map((l) =>
        `<span>${escapar(l).replace(/\*(.+?)\*/g, "<em>$1</em>")}</span>`).join("");
      el.innerHTML = `<p class="slide__nombre">${escapar(s.nombre)}</p><p class="slide__titulo">${lineas}</p>
        <div class="slide__mockup">${imagen(s.img, "slide__principal")}${s.cel ? imagen(s.cel, "slide__cel") : ""}</div>`;
    }
    return el;
  }

  // Mazo mezclado: salen todas antes de repetir y nunca dos veces seguidas la misma
  let todas = [], mazo = [], ultima = null;
  try { ultima = localStorage.getItem("vectyo-slide"); } catch (e) {}
  function proxima() {
    if (!mazo.length) {
      mazo = todas.slice();
      for (let i = mazo.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
      }
    }
    if (mazo.length > 1 && mazo[0].slug === ultima) mazo.push(mazo.shift());
    return mazo.shift();
  }

  let visible = true, reloj = 0;
  async function mostrar() {
    const s = proxima();
    const el = crear(s);
    await Promise.all([...el.querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
    const anteriores = pantalla.querySelectorAll(".slide");
    pantalla.appendChild(el);
    pantalla.classList.add("is-lista");
    setTimeout(() => anteriores.forEach((a) => a.remove()), 900);
    ultima = s.slug;
    // La primera de la visita queda guardada: la próxima vez arranca con otra
    if (!anteriores.length) try { localStorage.setItem("vectyo-slide", s.slug); } catch (e) {}
  }
  function seguir() {
    clearTimeout(reloj);
    if (QUIETO || !visible || document.hidden || todas.length < 2) return;
    reloj = setTimeout(() => mostrar().then(seguir), DURA);
  }

  async function arrancar() {
    ubicar();
    if (pantalla.hidden || todas.length) return;
    const r = await fetch(new URL("lista.json", BASE), { cache: "no-cache" });
    if (!r.ok) return;
    todas = await r.json();
    if (!todas.length) return;
    await mostrar();
    seguir();
  }

  new ResizeObserver(() => (todas.length ? ubicar() : arrancar())).observe(img);
  img.addEventListener("load", () => (todas.length ? ubicar() : arrancar()));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; seguir(); }).observe(foto);
  document.addEventListener("visibilitychange", seguir);
})();
