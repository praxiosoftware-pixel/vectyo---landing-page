/* Inicio: las propuestas del sector pasan como slides en la pantalla de la notebook.
   La lista (propuestas/lista.json) la arma _fuente/armar_slides.py. Orden siempre al azar. */
(() => {
  const foto = document.querySelector("[data-notebook]");
  if (!foto) return;

  const BASE = new URL("propuestas/", document.currentScript.src);
  const DURA = 5000;
  const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pantalla = document.createElement("div");
  pantalla.className = "notebook";
  pantalla.setAttribute("aria-hidden", "true");
  foto.appendChild(pantalla);
  // El lienzo mide 1280×800 y se achica con la pantalla
  new ResizeObserver(() => { pantalla.style.transform = `scale(${foto.clientWidth / 1280})`; }, { rootMargin: "300px" }).observe(foto);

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

  // Lo que se decide desde el panel (Landing page): orden, ocultas y textos. Sin respuesta, queda como estaba.
  const CLAVE = "sb_publishable_8NV1VqnKM6fKALVgSIyCUw_2zN5BGgx"; // pública
  async function ajustar(lista) {
    let d = {};
    try {
      const r = await fetch("https://rauekiejjkxgfoyicyhy.supabase.co/rest/v1/landing?select=datos&id=eq.portada",
        { headers: { apikey: CLAVE }, signal: AbortSignal.timeout(2500) });
      if (r.ok) d = (await r.json())[0]?.datos || {};
    } catch (e) {}
    const orden = d.orden || [], ocultos = new Set(d.ocultos || []);
    const puesto = (s) => { const i = orden.indexOf(s.slug); return i < 0 ? orden.length : i; };
    enOrden = d.modo === "orden";
    return lista.filter((s) => !ocultos.has(s.slug)).sort((a, b) => puesto(a) - puesto(b)).map((s) => ({ ...s, ...d.textos?.[s.slug] }));
  }

  // Al azar (mazo mezclado) o en el orden elegido: salen todas antes de repetir
  let enOrden = false;
  let todas = [], mazo = [], ultima = null;
  try { ultima = localStorage.getItem("vectyo-slide"); } catch (e) {}
  function proxima() {
    if (!mazo.length) {
      mazo = todas.slice();
      if (enOrden) return mazo.shift();
      for (let i = mazo.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
      }
    }
    if (mazo.length > 1 && mazo[0].slug === ultima) mazo.push(mazo.shift());
    return mazo.shift();
  }

  let visible = false, pedido = false, reloj = 0;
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
    const r = await fetch(new URL("lista.json", BASE), { cache: "no-cache" });
    if (!r.ok) return;
    todas = await ajustar(await r.json());
    if (!todas.length) return;
    await mostrar();
    seguir();
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !pedido) { pedido = true; arrancar(); } else seguir(); }).observe(foto);
  document.addEventListener("visibilitychange", seguir);
})();
