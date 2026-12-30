/* Portada: las líneas se construyen avanzando hacia la derecha y el azul se cierra chocando en la punta.
   Las formas salen de _fuente/direccion.py. Con ?t=1.2 se congela un momento, para revisar. */
(function () {
  const arte = document.querySelector("[data-direccion]");
  if (!arte) return;
  const portada = arte.closest(".dir");
  const vertical = matchMedia("(max-width: 760px), (max-aspect-ratio: 1/1)");
  const fijo = new URLSearchParams(location.search).get("t");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const NS = "http://www.w3.org/2000/svg", L = 4000, CHOQUE = 2.25, FIN = CHOQUE + .8;
  const limite = (k) => Math.min(1, Math.max(0, k));
  const mezcla = (a, b, k) => a + (b - a) * k;
  // el frente de avance es un corte en diagonal, perpendicular a la línea
  const bajando = (k, hasta = L) => [[-L, -L], [k + L, -L], [k - hasta, hasta], [-L, hasta]];
  const subiendo = (k, desde = -L) => [[-L, desde], [k + desde, desde], [k + L, L], [-L, L]];
  const poner = (el, pts) => el.setAttribute("points", pts.join(" "));

  const formas = [...arte.querySelectorAll("polygon")].map((el, n) => {
    const pts = el.getAttribute("points").split(" ").map((v) => v.split(",").map(Number));
    const rumbo = el.dataset.rumbo, ys = pts.map((v) => v[1]);
    const recorte = document.createElementNS(NS, "clipPath");
    recorte.id = "dir-r" + n;
    const cortes = (rumbo === "a" ? [0, 1] : [0]).map(() => recorte.appendChild(document.createElementNS(NS, "polygon")));
    arte.appendChild(recorte);
    el.setAttribute("clip-path", `url(#dir-r${n})`);
    // la rosa de arriba no entra por un borde: nace de la naranja cuando esta llega a ese punto
    const nace = Math.min(...ys) > 0 && Math.max(...ys) < 880;
    return { el, pts, rumbo, cortes, nace, desde: 0, hasta: 0 };
  });
  const impacto = arte.appendChild(document.createElementNS(NS, "path"));
  impacto.setAttribute("d", "M1497 124 L1805 432 L1533 719");
  impacto.setAttribute("fill", "none");
  impacto.setAttribute("stroke", "#003fe6");
  impacto.style.display = "none";

  // cada línea arranca justo en el borde visible, sea cual sea la pantalla
  function medir() {
    arte.setAttribute("viewBox", vertical.matches ? "640 0 1150 880" : "0 0 1786 880");
    const caja = arte.getBoundingClientRect(), hoja = portada.getBoundingClientRect();
    const u = caja.width / (vertical.matches ? 1150 : 1786);
    const sobra = vertical.matches ? 0 : Math.max(0, (hoja.height - caja.height) / 2 / u);
    for (const f of formas) {
      const s = f.rumbo === "i";
      const sumas = f.pts.map(([x, y]) => {
        const v = Math.min(880 + sobra, Math.max(-sobra, y)), corre = v - y;   // recorta a lo que se ve
        return s ? (x - corre) - v : (x + corre) + v;
      });
      f.desde = Math.min(...sumas) - 4;
      f.hasta = Math.max(...f.pts.map(([x, y]) => (s ? x - y : x + y))) + 4;
    }
  }

  function cuadro(s) {
    const k = limite((s - .15) / 1.45), lineas = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const punta = Math.pow(limite((s - 1.6) / (CHOQUE - 1.6)), 2);          // el azul acelera hasta chocar
    for (const { rumbo, cortes, nace, desde, hasta } of formas) {
      if (rumbo === "a") {
        poner(cortes[0], bajando(mezcla(1320, 2206, punta), 432.6));
        poner(cortes[1], subiendo(mezcla(472, 1342, punta), 431.4));
      } else poner(cortes[0], (rumbo === "s" ? bajando : subiendo)(mezcla(desde, hasta, nace ? limite((lineas - .55) / .45) : lineas)));
    }
    // el golpe: la flecha se sacude y sale una onda desde la punta
    const d = s - CHOQUE, sacude = d > 0 && d < .6 ? Math.sin(d * 24) * Math.exp(-d * 8) * 34 : 0;
    arte.style.transform = sacude ? `translateX(${sacude * arte.clientWidth / 1786}px)` : "";
    const onda = limite(d / .55);
    impacto.style.display = d > 0 && onda < 1 ? "" : "none";
    impacto.setAttribute("transform", `translate(${onda * 90} 0)`);
    impacto.setAttribute("stroke-width", 30 * (1 - onda));
    impacto.setAttribute("opacity", .7 * (1 - onda));
  }

  // terminada la entrada se sacan los recortes: nada queda dependiendo del tamaño de la ventana
  let listo = false;
  const terminar = () => { listo = true; formas.forEach(({ el }) => el.removeAttribute("clip-path")); impacto.style.display = "none"; arte.style.transform = ""; };

  function arrancar() {
    medir();
    portada.classList.add("anima");
    let inicio;
    const paso = (ms) => {
      if (listo) return;
      inicio ??= ms;
      const s = (ms - inicio) / 1000;
      cuadro(s);
      if (s < FIN) requestAnimationFrame(paso); else terminar();
    };
    requestAnimationFrame(paso);
  }

  addEventListener("resize", medir);
  medir();
  if (fijo !== null) cuadro(+fijo);
  else if (quieto || scrollY > innerHeight * .5) terminar();
  else {
    cuadro(0);
    // si está la entrada del logo, la animación empieza cuando esa hoja se va
    const intro = document.querySelector("[data-intro]");
    if (intro && document.documentElement.classList.contains("intro-on")) {
      const mira = new MutationObserver(() => { if (intro.classList.contains("sale")) { mira.disconnect(); arrancar(); } });
      mira.observe(intro, { attributes: true, attributeFilter: ["class"] });
      setTimeout(() => { if (!portada.classList.contains("anima")) { mira.disconnect(); arrancar(); } }, 6000);
    } else arrancar();
  }
  arte.classList.add("lista");
})();
