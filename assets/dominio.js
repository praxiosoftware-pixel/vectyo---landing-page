/* Página de dominio: el nombre que se escribe en la barra aparece en toda la página
   y va en el mensaje de WhatsApp. Los textos de cada idioma vienen en los data- del HTML. */
(() => {
  const raiz = document.querySelector("[data-dominio]");
  if (!raiz) return;
  const barra = raiz.querySelector(".dom-barra");
  const input = barra.querySelector("input");
  const espejo = barra.querySelector(".dom-espejo");
  const extTexto = barra.querySelector('[data-dom="ext"]');
  const gigante = raiz.querySelector(".dom-unico__nombre");
  const cta = raiz.querySelector("[data-dom-cta]");
  const ejemplos = raiz.dataset.ejemplos.split(",");
  const base = ejemplos[0];
  let ext = ".com";
  let propio = false; /* true cuando la persona escribió su nombre */

  /* "Panadería Doña Rosa" → panaderiadonarosa */
  const limpiar = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+/, "");

  /* La letra se agranda o se achica para que el dominio entre justo en una línea */
  const ajustar = () => {
    const e = getComputedStyle(barra);
    const libre = barra.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight)
      - barra.querySelector(".dom-candado").getBoundingClientRect().width - parseFloat(e.columnGap) - 4;
    const fs = parseFloat(e.fontSize);
    /* piso de 9,5 letras: así el tamaño no salta mientras se escribe */
    const ancho = Math.max(fs * 9.5, espejo.getBoundingClientRect().width + extTexto.getBoundingClientRect().width);
    barra.style.setProperty("--fs", Math.min(112, Math.max(15, (libre / ancho) * fs)).toFixed(1) + "px");

    const caja = gigante.parentElement;
    const c = getComputedStyle(caja);
    const total = caja.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    const rango = document.createRange();
    rango.selectNodeContents(gigante);
    const fu = parseFloat(getComputedStyle(gigante).fontSize);
    gigante.style.setProperty("--fs-u", Math.min(170, (total / rango.getBoundingClientRect().width) * fu * 0.98).toFixed(1) + "px");
  };

  /* En la barra va lo que se está escribiendo; el resto de la página nunca queda vacío */
  const pintar = (texto) => {
    const nombre = texto.replace(/-+$/, "") || base;
    espejo.textContent = texto || " ";
    raiz.querySelectorAll("[data-dom]").forEach((el) => {
      el.textContent = { nombre, ext, dominio: nombre + ext }[el.dataset.dom];
    });
    cta.dataset.wa = propio ? raiz.dataset.msj.replace("{dominio}", nombre + ext) : raiz.dataset.msjVacio;
    prepararWa(raiz);
    ajustar();
  };

  input.addEventListener("input", () => {
    const limpio = limpiar(input.value);
    if (limpio !== input.value) input.value = limpio;
    propio = limpio !== "";
    pintar(limpio);
  });
  input.addEventListener("focus", () => {
    parar();
    if (!propio) { input.value = base; pintar(base); }
    input.select();
  });
  input.addEventListener("blur", () => { if (!input.value) { input.value = base; pintar(base); } });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });

  raiz.querySelectorAll("[data-ext]").forEach((b, _, todos) => b.addEventListener("click", () => {
    ext = b.dataset.ext;
    todos.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    pintar(input.value);
  }));

  /* Mientras nadie toca nada, la barra escribe ejemplos (solo la barra, para no marear) */
  let reloj = 0;
  const parar = () => { clearTimeout(reloj); reloj = -1; };
  const mostrar = (t) => { input.value = t; espejo.textContent = t || " "; ajustar(); };
  const escribir = (i, n, borrando) => {
    if (reloj === -1) return;
    const palabra = ejemplos[i];
    mostrar(palabra.slice(0, n));
    if (borrando && n === 0) return void (reloj = setTimeout(escribir, 260, (i + 1) % ejemplos.length, 1, false));
    if (!borrando && n === palabra.length) return void (reloj = setTimeout(escribir, 2200, i, n - 1, true));
    reloj = setTimeout(escribir, borrando ? 38 : 85, i, n + (borrando ? -1 : 1), borrando);
  };

  /* Sin dominio / con dominio: cambia solo una vez al llegar; después manda la persona */
  const cambio = raiz.querySelector("[data-dom-cambio]");
  const ver = (con) => {
    cambio.classList.toggle("is-con", con);
    cambio.querySelectorAll("[data-ver]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.ver === "con") === con)));
  };
  let tocado = false;
  cambio.querySelectorAll("[data-ver]").forEach((b) => b.addEventListener("click", () => { tocado = true; ver(b.dataset.ver === "con"); }));
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    setTimeout(() => { if (!tocado) ver(true); }, 1500);
  }, { threshold: 0.6 });
  io.observe(cambio.querySelector(".dom-filas"));

  window.addEventListener("resize", ajustar);
  const arrancar = () => {
    ajustar();
    if (!reduceMotion && document.activeElement !== input) reloj = setTimeout(escribir, 2200, 0, base.length - 1, true);
  };
  pintar(base);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(arrancar);
})();
