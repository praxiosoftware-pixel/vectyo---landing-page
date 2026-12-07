/* ==========================================================
   Vectyo · script del sitio
   ⚠️ CONFIGURACIÓN: cambiar acá el número y las redes.
   Se actualizan solos en todas las páginas.
   ========================================================== */
const VECTYO = {
  // Número de WhatsApp con código de país, sin + ni espacios. Ej: 5493511234567
  whatsapp: "5492617776907",
  instagram: "https://www.instagram.com/vectyo.software/",
  instagramUsuario: "@vectyo.software",
  // Mail de contacto. Vacío = los formularios solo ofrecen WhatsApp. Con un mail, aparece "Send by email".
  email: "",
  // Google Analytics 4: pegar acá el ID de medición (G-XXXXXXX). Vacío = no se carga.
  // Las visitas también las cuenta Vercel Web Analytics (se activa en el panel de Vercel).
  ga4: "",
};

document.documentElement.classList.add("js");

/* Idioma de la página (es, en o pt). Las versiones en inglés y portugués están en en/ y pt/. */
const IDIOMA = (document.documentElement.lang || "es").slice(0, 2);
const TEXTOS_JS = {
  es: { hola: "Hola Vectyo!", vi: (t) => `Hola Vectyo! Vi "${t}" en su web y quiero algo así para mi negocio`, pieza: (t, n, de) => `${t}, pieza ${n} de ${de}` },
  en: { hola: "Hi Vectyo!", vi: (t) => `Hi Vectyo! I saw "${t}" on your website and I'd like something like it for my business`, pieza: (t, n, de) => `${t}, piece ${n} of ${de}` },
  pt: { hola: "Olá, Vectyo!", vi: (t) => `Olá, Vectyo! Vi "${t}" no site de vocês e quero algo assim para o meu negócio`, pieza: (t, n, de) => `${t}, peça ${n} de ${de}` },
};
const T = TEXTOS_JS[IDIOMA] || TEXTOS_JS.es;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Medición: cada clic a WhatsApp o Instagram es un evento ----------
   "consulta_whatsapp" con la página y el botón de origen. Va a Vercel y a GA4 si están. */
if (VECTYO.ga4) {
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${VECTYO.ga4}`;
  document.head.append(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", VECTYO.ga4);
}
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
const pagina = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
const medir = (evento, datos = {}) => {
  const d = { pagina, ...datos };
  try { window.va("event", { name: evento, data: d }); } catch { /* sin Vercel */ }
  try { if (window.gtag) window.gtag("event", evento, d); } catch { /* sin GA4 */ }
};
const origenDe = (el) => (el.dataset.medir || el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40);
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  if (/wa\.me\//.test(a.href)) medir("consulta_whatsapp", { origen: origenDe(a) });
  else if (/instagram\.com/.test(a.href)) medir("click_instagram", { origen: origenDe(a) });
}, { capture: true });

const waLink = (mensaje) => `https://wa.me/${VECTYO.whatsapp}?text=${encodeURIComponent(mensaje)}`;

/* ---------- Links de WhatsApp e Instagram ---------- */
const prepararWa = (raiz = document) =>
  raiz.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waLink(a.dataset.wa || T.hola);
    a.target = "_blank";
    a.rel = "noopener";
  });
prepararWa();
document.querySelectorAll("[data-ig]").forEach((a) => {
  a.href = VECTYO.instagram;
  a.target = "_blank";
  a.rel = "noopener";
});
document.querySelectorAll("[data-ig-handle]").forEach((el) => (el.textContent = VECTYO.instagramUsuario));

/* ---------- Formularios que abren WhatsApp con el mensaje armado ---------- */
document.querySelectorAll("form[data-wa-form]").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const lineas = [form.dataset.waForm];
    form.querySelectorAll("[name]").forEach((campo) => {
      const valor = campo.value.trim();
      if (!valor) return;
      const etiqueta = form.querySelector(`label[for="${campo.id}"]`);
      lineas.push(`• ${etiqueta ? etiqueta.textContent : campo.name}: ${valor}`);
    });
    if (VECTYO.email && e.submitter && e.submitter.hasAttribute("data-por-mail")) {
      medir("consulta_mail", { origen: "formulario " + pagina });
      const asunto = form.dataset.mailAsunto || "Vectyo";
      location.href = `mailto:${VECTYO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(lineas.join("\n"))}`;
      return;
    }
    medir("consulta_whatsapp", { origen: "formulario " + pagina });
    window.open(waLink(lineas.join("\n")), "_blank", "noopener");
  });
  // Con mail configurado, el botón de mail pasa a ser el principal y WhatsApp queda como segunda opción.
  const porMail = form.querySelector("[data-por-mail]");
  const porWa = form.querySelector("[data-por-wa]");
  if (VECTYO.email && porMail) {
    porMail.hidden = false;
    if (porWa) porWa.classList.replace("btn--acento", "btn--ghost");
  }
});

/* ---------- Menú en celular ---------- */
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");
if (toggle && nav) {
  const cerrar = () => {
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  };
  toggle.addEventListener("click", () => {
    if (toggle.getAttribute("aria-expanded") === "true") return cerrar();
    toggle.setAttribute("aria-expanded", "true");
    nav.classList.add("is-open");
    document.body.classList.add("nav-open");
  });
  /* al tocar un link, el panel se cierra suave y recién después cambia la página */
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", (e) => {
    if (toggle.getAttribute("aria-expanded") !== "true" || e.metaKey || e.ctrlKey || e.shiftKey) return cerrar();
    const destino = a.href;
    if (a.getAttribute("aria-current") === "page") { e.preventDefault(); return cerrar(); }
    e.preventDefault();
    cerrar();
    setTimeout(() => { location.href = destino; }, 180);
  }));
  /* tocar afuera del panel también lo cierra */
  document.addEventListener("click", (e) => {
    if (toggle.getAttribute("aria-expanded") === "true" && !nav.contains(e.target) && !toggle.contains(e.target)) cerrar();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && cerrar());
}

/* ---------- Nosotros: la línea de la historia se llena al bajar ---------- */
const historia = document.querySelector("[data-historia]");
if (historia) {
  const hitos = [...historia.querySelectorAll(".historia__hito")];
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const caja = historia.getBoundingClientRect();
    const marca = window.innerHeight * 0.62; /* punto de la pantalla que "lee" la historia */
    const p = Math.max(0, Math.min(1, (marca - caja.top) / caja.height));
    historia.style.setProperty("--progreso", p.toFixed(3));
    hitos.forEach((h) => h.classList.toggle("is-alcanzado", h.getBoundingClientRect().top + 12 < marca));
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  pintar();
}

/* ---------- Home · Nuestra historia: la foto de la web se hunde en el negro al bajar ---------- */
const hundir = document.querySelector("[data-hundir]");
if (hundir && !reduceMotion) {
  const seccion = hundir.closest(".origen") || hundir;
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const caja = hundir.getBoundingClientRect();
    const inicio = window.innerHeight * 0.3; /* se ve entera hasta que su borde de arriba sube a este punto; ahí empieza a hundirse */
    const p = Math.max(0, Math.min(1, (inicio - caja.top) / (caja.height * 0.9)));
    seccion.style.setProperty("--hundir", p.toFixed(3));
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  pintar();
}

/* ---------- Isla: píldora que sigue al link activo o con el mouse ---------- */
const indicador = document.querySelector(".isla__indicador");
if (indicador && nav) {
  const activo = nav.querySelector('a[aria-current="page"]');
  const mover = (a) => {
    if (!a) { indicador.classList.remove("is-visible"); return; }
    indicador.style.width = a.offsetWidth + "px";
    indicador.style.transform = `translateX(${a.offsetLeft}px)`;
    indicador.classList.add("is-visible");
  };
  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("mouseenter", () => mover(a));
    a.addEventListener("focus", () => mover(a));
  });
  nav.addEventListener("mouseleave", () => mover(activo));
  const inicial = () => { indicador.style.transition = "none"; mover(activo); indicador.offsetWidth; indicador.style.transition = ""; };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(inicial); else inicial();
  window.addEventListener("resize", inicial);
}

/* ---------- Header con blur al hacer scroll ---------- */
const header = document.querySelector(".header");
const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Título del hero palabra por palabra ---------- */
document.querySelectorAll("[data-palabras]").forEach((titulo) => {
  if (reduceMotion) return;
  let i = 0;
  const partir = (nodo) => {
    [...nodo.childNodes].forEach((hijo) => {
      if (hijo.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        hijo.textContent.split(/(\s+)/).forEach((trozo) => {
          if (!trozo) return;
          if (/^\s+$/.test(trozo)) return frag.append(trozo);
          const s = document.createElement("span");
          s.className = "w";
          s.style.setProperty("--i", i++);
          s.textContent = trozo;
          frag.append(s);
        });
        hijo.replaceWith(frag);
      } else if (hijo.nodeType === Node.ELEMENT_NODE) {
        partir(hijo);
      }
    });
  };
  titulo.setAttribute("aria-label", titulo.textContent.trim());
  partir(titulo);
});

/* ---------- Imágenes: skeleton hasta que cargan ---------- */
document.querySelectorAll(".skeleton img").forEach((img) => {
  const listo = () => {
    img.classList.add("is-loaded");
    img.closest(".skeleton").classList.add("is-loaded");
  };
  if (img.complete && img.naturalWidth) listo();
  else img.addEventListener("load", listo, { once: true });
});

/* ---------- Reveal al scroll con stagger ---------- */
const reveals = [...document.querySelectorAll(".reveal")];
const animarEntrada = (lista) => {
  if (!("IntersectionObserver" in window)) return lista.forEach((el) => el.classList.add("is-in"));
  const io = new IntersectionObserver(
    (entries) => {
      const visibles = entries.filter((en) => en.isIntersecting);
      visibles.forEach((en, n) => {
        en.target.style.setProperty("--d", n);
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
  );
  lista.forEach((el) => io.observe(el));
};
animarEntrada(reveals);

/* ---------- Me gusta (se guarda solo en este navegador) ---------- */
const LIKES_KEY = "vectyo-likes";
const leerLikes = () => {
  try { return new Set(JSON.parse(localStorage.getItem(LIKES_KEY) || "[]")); } catch { return new Set(); }
};
const likes = leerLikes();
const guardarLikes = () => {
  try { localStorage.setItem(LIKES_KEY, JSON.stringify([...likes])); } catch { /* sin almacenamiento: no pasa nada */ }
};
const pintarLikes = (id) =>
  document.querySelectorAll(`.like[data-id="${id}"]`).forEach((b) => {
    b.setAttribute("aria-pressed", likes.has(id) ? "true" : "false");
  });
document.querySelectorAll(".like[data-id]").forEach((b) => {
  b.setAttribute("aria-pressed", likes.has(b.dataset.id) ? "true" : "false");
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    const id = b.dataset.id;
    likes.has(id) ? likes.delete(id) : likes.add(id);
    guardarLikes();
    pintarLikes(id);
    b.classList.remove("pop");
    void b.offsetWidth;
    b.classList.add("pop");
  });
});

/* ---------- Filtros con indicador animado ---------- */
document.querySelectorAll("[data-filtros]").forEach((barra) => {
  const chips = barra.querySelector(".chips");
  const ind = barra.querySelector(".chips__ind");
  const grilla = document.getElementById(barra.dataset.filtros);
  if (!chips || !grilla) return;
  const vacio = grilla.querySelector(".shots__empty");
  const moverIndicador = (chip) => {
    if (!ind) return;
    ind.style.width = `${chip.offsetWidth}px`;
    ind.style.transform = `translateX(${chip.offsetLeft - 2}px)`;
  };
  const activar = (chip) => {
    chips.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === chip ? "true" : "false"));
    moverIndicador(chip);
    const cat = chip.dataset.cat;
    let visibles = 0;
    grilla.querySelectorAll(".shot").forEach((s) => {
      const mostrar = cat === "todo" || s.dataset.cat === cat;
      s.hidden = !mostrar;
      if (mostrar) {
        visibles++;
        s.classList.remove("is-in");
        s.style.setProperty("--d", visibles - 1);
        requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add("is-in")));
      }
    });
    if (vacio) vacio.hidden = visibles > 0;
  };
  chips.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => activar(c)));
  const inicial = chips.querySelector('.chip[aria-pressed="true"]') || chips.querySelector(".chip");
  requestAnimationFrame(() => { moverIndicador(inicial); chips.classList.add("is-ready"); });
  window.addEventListener("resize", () => moverIndicador(chips.querySelector('.chip[aria-pressed="true"]')));
});

/* ---------- Visor de piezas ---------- */
const visor = document.getElementById("visor");
if (visor && typeof visor.showModal === "function") {
  const titulo = visor.querySelector("[data-visor-titulo]");
  const tipo = visor.querySelector("[data-visor-tipo]");
  const pista = visor.querySelector(".visor__track");
  const cta = visor.querySelector("[data-visor-cta]");
  document.querySelectorAll("[data-visor]").forEach((boton) => {
    boton.addEventListener("click", () => {
      const shot = boton.closest(".shot");
      const piezas = JSON.parse(shot.dataset.piezas || "[]");
      titulo.textContent = shot.dataset.titulo;
      tipo.textContent = shot.dataset.tipo;
      pista.replaceChildren(
        ...piezas.map((src, n) => {
          const img = new Image();
          img.src = src;
          img.alt = T.pieza(shot.dataset.titulo, n + 1, piezas.length);
          img.loading = n < 3 ? "eager" : "lazy";
          return img;
        })
      );
      cta.dataset.wa = T.vi(shot.dataset.titulo);
      prepararWa(visor);
      visor.showModal();
      pista.scrollLeft = 0;
    });
  });
  visor.querySelector("[data-visor-cerrar]").addEventListener("click", () => visor.close());
  visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
}

/* ---------- Año del footer ---------- */
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Idioma: el que se elige a mano queda guardado (lo lee la detección del <head>) ---------- */
document.querySelectorAll("[data-idioma]").forEach((a) =>
  a.addEventListener("click", () => { try { localStorage.setItem("vectyo-idioma", a.dataset.idioma); } catch { /* sin storage */ } }));
const menuIdioma = document.querySelector(".idioma-menu");
if (menuIdioma) {
  document.addEventListener("click", (e) => { if (menuIdioma.open && !menuIdioma.contains(e.target)) menuIdioma.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menuIdioma.open = false; });
}
