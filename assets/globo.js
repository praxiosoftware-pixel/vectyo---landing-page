/* Vectyo · el globo de negocios (trabajos.html, en/ y pt/). Los puntos se cargan desde el panel: Software → Globo (SQL 35).
   Los puntos recorren sin parar los seis colores de la marca, como los botones de Comunidad; los que se suman aparecen al bajar.
   Entra la lista liviana de todos los puntos y la ficha de cada uno se pide recién al tocarlo. */
(() => {
  const viaje = document.querySelector(".viaje"); if (!viaje) return;
  const raiz = document.documentElement, $ = s => viaje.querySelector(s), BASE = raiz.getAttribute("data-raiz") || "";
  const movil = matchMedia("(max-width: 760px)").matches, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const z = movil ? -.9 : 0;
  const T = {
    es: { hecho: "Hecho en Vectyo", negocio: "Comercio", software: "Usa el software de Vectyo", ia: "Automatización", webs: "Web", redes: "Redes", marca: "Marca", web: "Ver la web", llegar: "Cómo llegar", por: "Creado por ", cerrar: "Cerrar", nada: "No encontramos ese negocio.", error: "No pudimos cargar su ficha. Probá de nuevo." },
    en: { hecho: "Made by Vectyo", negocio: "Business", software: "Uses Vectyo software", ia: "Automation", webs: "Website", redes: "Social media", marca: "Brand", web: "Visit website", llegar: "Get directions", por: "Created by ", cerrar: "Close", nada: "We couldn't find that business.", error: "We couldn't load its details. Please try again." },
    pt: { hecho: "Feito na Vectyo", negocio: "Comércio", software: "Usa o software da Vectyo", ia: "Automação", webs: "Site", redes: "Redes", marca: "Marca", web: "Ver o site", llegar: "Como chegar", por: "Criado por ", cerrar: "Fechar", nada: "Não encontramos esse negócio.", error: "Não conseguimos carregar a ficha. Tente de novo." }
  }[(raiz.lang || "es").slice(0, 2)];

  /* ---------- datos ---------- */
  const SB = "https://rauekiejjkxgfoyicyhy.supabase.co", CLAVE = { apikey: "sb_publishable_8NV1VqnKM6fKALVgSIyCUw_2zN5BGgx", "Content-Type": "application/json" };
  const pedir = (ruta, cuerpo) => fetch(SB + ruta, { method: cuerpo ? "POST" : "GET", body: cuerpo && JSON.stringify(cuerpo), headers: CLAVE, referrerPolicy: "no-referrer", signal: AbortSignal.timeout(8000) })
    .then(r => { if (!r.ok) throw new Error("http " + r.status); return r.json(); });
  // Mientras no esté el SQL 35, salen los puntos del mapa anterior
  const anterior = () => pedir("/rest/v1/mapa_publico?select=negocio,ciudad,pais,lat,lng,servicios,web,responsable,responsable_foto,imagen")
    .then(l => l.map((c, i) => ({ ...c, id: "m" + i, tipo: "hecho", nombre: c.negocio, completo: true })));
  const PUNTOS = pedir("/rest/v1/rpc/globo", {}).catch(anterior).catch(() => []);
  const plano = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const km = (a, lng, lat) => Math.hypot((a.lng - lng) * 93, (a.lat - lat) * 111);
  // Dónde bajar: la zona con más negocios y, a más de 60 km, la segunda. Sale de los puntos, así acompaña a medida que se suman.
  function paradas(l) {
    const zona = l => {
      let mejor = null; const salto = Math.ceil(l.length / 500);
      for (let i = 0; i < l.length; i += salto) { const v = l.filter(n => km(n, l[i].lng, l[i].lat) < 5); if (!mejor || v.length > mejor.length) mejor = v; }
      return mejor && [mejor.reduce((t, n) => t + n.lng, 0) / mejor.length, mejor.reduce((t, n) => t + n.lat, 0) / mejor.length];
    };
    const a = zona(l) || [-68.845, -32.89]; return [a, zona(l.filter(n => km(n, ...a) > 60)) || a];
  }
  // Cada uno aparece cuando la cámara pasa por su zona; al final, el resto
  function ordenar(l, [a, b]) {
    const tandas = [[], [], []];
    l.forEach(n => { const x = km(n, ...a), y = km(n, ...b); n.d = Math.min(x, y); tandas[x < 60 ? 0 : y < 60 ? 1 : 2].push(n); });
    [[.3, .46], [.585, .72], [.77, .95]].forEach(([a, b], i) => tandas[i].sort((x, y) => x.d - y.d).forEach((n, k, t) => n.orden = a + (b - a) * k / t.length));
    return l;
  }

  // Recorrido de la cámara: [momento, lng, lat, zoom, inclinación, giro]
  function ruta([a, b]) {
    const d = km({ lng: a[0], lat: a[1] }, ...b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lejos = Math.max(3.2, Math.min(7, 7 - Math.log2(Math.max(d, 230) / 230)));
    return [[0, -62, -22, 2.85 + z, 0, 0], [.05, -62, -22, 2.85 + z, 0, 0],
      [.17, ...m, lejos - .7 + z, 0, 0], [.22, ...m, lejos - .6 + z, 0, 0],
      [.31, ...a, 12.2 + z, 52, -18], [.47, a[0] + .003, a[1] + .003, 12.8 + z, 58, 14],
      [.535, ...m, lejos + z, 10, 0],
      [.61, ...b, 12.4 + z, 52, 20], [.73, b[0] + .002, b[1] + .003, 13 + z, 58, -12],
      [.83, -64, -36.5, 4.25 + z, 0, 0], [1, -64, -36.5, 4.15 + z, 0, 0]];
  }
  let RUTA = ruta([[-68.845, -32.89], [-66.336, -33.3]]);
  const suave = t => t * t * (3 - 2 * t);
  function camara(p) {
    let i = 1; while (i < RUTA.length - 1 && p > RUTA[i][0]) i++;
    const a = RUTA[i - 1], b = RUTA[i], f = suave(Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))));
    const zoom = a[3] + (b[3] - a[3]) * f, dz = b[3] - a[3];
    // El centro se mueve al ritmo del zoom: el destino queda siempre a la vista
    const c = Math.abs(dz) > .8 ? (1 - 2 ** (a[3] - zoom)) / (1 - 2 ** -dz) : f;
    const m = (n, k) => a[n] + (b[n] - a[n]) * k;
    return { center: [m(1, c), m(2, c)], zoom, pitch: m(4, f), bearing: m(5, f) };
  }

  function estilo(base) {
    const e = structuredClone(base), pinta = (l, p) => l.paint = { ...l.paint, ...p };
    e.projection = { type: ["interpolate", ["linear"], ["zoom"], 5, "vertical-perspective", 7, "mercator"] };
    e.sky = { "sky-color": "#050608", "horizon-color": "#0e3b40", "fog-color": "#050608", "sky-horizon-blend": .6, "horizon-fog-blend": .8, "fog-ground-blend": .7, "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0] };
    e.layers = e.layers.filter(l => !/oneway|other$|ne2/.test(l.id) || l.id === "place_country_other");
    for (const l of e.layers) {
      const id = l.id;
      if (id === "background") pinta(l, { "background-color": "#171b21" });
      else if (id === "water") pinta(l, { "fill-color": "#072a2e" });
      else if (id === "waterway") pinta(l, { "line-color": "#0b3a40" });
      else if (/^land/.test(id)) pinta(l, { "fill-color": "#1b2026" });
      else if (id === "building") pinta(l, { "fill-color": "#252b33", "fill-outline-color": "#323a44" });
      else if (/^(highway|road|railway|aeroway)/.test(id) && l.type === "line") pinta(l, { "line-color": /casing/.test(id) ? "#14171c" : "#3d4652" });
      else if (/^boundary_country/.test(id)) pinta(l, { "line-color": "rgba(204,221,241,.38)" });
      else if (/^boundary_state/.test(id)) pinta(l, { "line-color": "rgba(204,221,241,.16)" });
      if (id === "place_state") l.minzoom = 5;
      if (l.type === "symbol" && l.layout?.["text-field"]) {
        l.layout["text-field"] = ["coalesce", ["get", "name:es"], ["get", "name:latin"], ["get", "name"]];
        pinta(l, { "text-color": "#b9c0ca", "text-halo-color": "#12151a", "text-halo-width": 1.2 });
      }
    }
    const iTexto = e.layers.findIndex(l => l.type === "symbol");
    e.layers.splice(iTexto, 0, { id: "edificios-3d", type: "fill-extrusion", source: "openmaptiles", "source-layer": "building", minzoom: 12.5, paint: {
      "fill-extrusion-color": "#303843", "fill-extrusion-height": ["coalesce", ["get", "render_height"], 8], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": .85 } });
    if (!movil) {   // montañas sombreadas; el volumen 3D bajaba la fluidez de 60 a 30 cuadros
      e.sources.sombras = { type: "raster-dem", tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"], encoding: "terrarium", tileSize: 256, maxzoom: 14, attribution: "Relieve: Mapzen / AWS Terrain Tiles" };
      e.layers.splice(e.layers.findIndex(l => l.id === "waterway"), 0, { id: "relieve", type: "hillshade", source: "sombras", paint: { "hillshade-shadow-color": "#050608", "hillshade-highlight-color": "rgba(204,221,241,.16)", "hillshade-accent-color": "#1d232a", "hillshade-exaggeration": .55 } });
    }
    return e;
  }

  // Los colores de los botones de Comunidad (cm-multi-fondo): 12 s por vuelta, con la flecha en blanco u oscuro según el fondo
  const PALETA = [[220, 36, 54], [255, 106, 31], [255, 191, 18], [180, 236, 58], [34, 207, 200], [37, 96, 245]], FASES = PALETA.length, VUELTA = 12000;
  const momento = fase => ((quieto ? 0 : performance.now() / VUELTA) + fase / FASES) % 1;
  function color(fase) {
    const x = momento(fase) * FASES, i = Math.floor(x), a = PALETA[i], b = PALETA[(i + 1) % FASES];
    return `rgb(${a.map((n, k) => Math.round(n + (b[k] - n) * (x - i))).join()})`;
  }
  // Pin con las flechas de Vectyo: uno por fase, que se vuelve a pintar solo
  const GOTA = new Path2D(), FLECHAS = new Path2D("M0 0 L40 0 L77 45 L40 90 L0 90 L37 45 Z M51.5 45 L22.72 80 L33.72 80 L62.5 45 L33.72 10 L22.72 10 Z M52 0 L76 0 L113 45 L76 90 L52 90 L89 45 Z");
  GOTA.arc(46, 44, 38, Math.PI * .82, Math.PI * .18); GOTA.quadraticCurveTo(68, 84, 46, 108); GOTA.quadraticCurveTo(24, 84, 46 + 38 * Math.cos(Math.PI * .82), 44 + 38 * Math.sin(Math.PI * .82));
  // Imagen que se vuelve a pintar sola. Cambiar colores por estilo obligaba al mapa a recalcular todos los puntos.
  let pulso = 0;
  function viva(w, h, fase, dibujar) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true });
    let visto = -1;
    return { width: w, height: h, data: new Uint8Array(w * h * 4), render() {
      if (visto === pulso) return false; visto = pulso;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); dibujar(x, color(fase), momento(fase));
      this.data = x.getImageData(0, 0, w, h).data; return true;
    } };
  }
  const pin = fase => viva(92, 112, fase, (x, tono, m) => {
    x.fillStyle = tono; x.fill(GOTA); x.lineWidth = 4; x.strokeStyle = "#fff"; x.stroke(GOTA);
    x.translate(24, 26); x.scale(.4, .4); x.fillStyle = m > .08 && m < .75 ? "#10131c" : "#fff"; x.fill(FLECHAS, "evenodd");
  });
  const redondel = fase => viva(48, 48, fase, (x, tono) => {
    x.fillStyle = tono; x.globalAlpha = .24; x.beginPath(); x.arc(24, 24, 23, 0, 7); x.fill();
    x.globalAlpha = 1; x.beginPath(); x.arc(24, 24, 11, 0, 7); x.fill();
  });

  const geo = l => ({ type: "FeatureCollection", features: l.map((n, i) => ({ type: "Feature", id: i, properties: { nombre: n.nombre, fase: i % FASES }, geometry: { type: "Point", coordinates: [n.lng, n.lat] } })) });

  let mapa, ml, todos = [], suman = [], tam = [], textos = [], listo = false, meta = 0, va = 0, explorando = false, ultimo = -1, popup = null;
  // Cada punto guarda su tamaño (0 a 1, con un "pop" en el medio) y solo se toca mientras aparece o desaparece
  const TAM = ["coalesce", ["feature-state", "t"], 0];
  const radio = (...pares) => ["interpolate", ["linear"], ["zoom"], ...pares.flatMap(([zz, r]) => [zz, ["*", r, TAM]])];
  function aparecer(p) {
    suman.forEach((n, id) => {
      const d = p - n.orden, k = d <= 0 ? 0 : d < .006 ? d / .006 * 1.7 : d < .014 ? 1.7 - (d - .006) / .008 * .7 : 1;
      if (k !== tam[id]) { tam[id] = k; mapa.setFeatureState({ source: "suman", id }, { t: k }); }
    });
  }
  function medir() { const h = viaje.offsetHeight - innerHeight; meta = Math.min(1, Math.max(0, (scrollY - viaje.offsetTop) / h)); if (quieto) va = meta; }
  function pintar(p) {
    let cual = 0; textos.forEach((t, i) => { if (i && p >= (+t.dataset.en + +textos[i - 1].dataset.en) / 2) cual = i; });
    textos.forEach((t, i) => t.classList.toggle("va", i === cual && !explorando));
    if (listo) { mapa.jumpTo({ ...camara(p), padding: movil ? { bottom: innerHeight * .34, top: 0, left: 0, right: 0 } : { left: innerWidth * .42, top: 0, bottom: 0, right: 0 } }); aparecer(p); }
  }
  function cuadro() {
    if (!explorando) { va += (meta - va) * .11; if (Math.abs(meta - va) < .00005) va = meta; if (va !== ultimo) { ultimo = va; pintar(va); } }
    requestAnimationFrame(cuadro);
  }

  /* ---------- explorar a mano: se sueltan los controles del mapa y se frena la página ---------- */
  const MANOS = ["scrollZoom", "dragPan", "dragRotate", "touchZoomRotate", "doubleClickZoom", "keyboard"], barra = $(".viaje__barra"), busca = $(".viaje__busca input"), res = $(".viaje__busca ul");
  function explorar(si) {
    if (!listo) return;
    explorando = si; raiz.classList.toggle("explorando", si); barra.hidden = !si; ultimo = -1;
    MANOS.forEach(m => mapa[m][si ? "enable" : "disable"]());
    if (si) { suman.forEach((n, id) => { tam[id] = 1; mapa.setFeatureState({ source: "suman", id }, { t: 1 }); }); mapa.easeTo({ padding: { top: 0, left: 0, right: 0, bottom: 0 }, duration: quieto ? 0 : 700 }); busca.focus({ preventScroll: true }); }
    else { popup?.remove(); busca.value = ""; res.replaceChildren(); $(".explorar").focus({ preventScroll: true }); }
  }
  busca.addEventListener("input", () => {
    const q = plano(busca.value.trim());
    const l = q ? todos.filter(n => plano([n.nombre, n.rubro, n.ciudad].join(" ")).includes(q)).slice(0, 6) : [];
    res.replaceChildren(...l.map(n => el("li", {}, el("button", { type: "button", onclick: () => { res.replaceChildren(); busca.value = n.nombre; mapa.once("moveend", () => ficha(n)); mapa.flyTo({ center: [n.lng, n.lat], zoom: 14, pitch: movil ? 0 : 45, duration: quieto ? 0 : 1800 }); } },
      el("b", { textContent: n.nombre }), el("small", { textContent: [n.rubro, n.ciudad].filter(Boolean).join(" · ") })))), ...(q && !l.length ? [el("li", { className: "nada", textContent: T.nada })] : []));
  });

  /* ---------- ficha: todo lo que escribe un negocio entra como texto, nunca como HTML ---------- */
  function el(t, props, ...hijos) { const e = Object.assign(document.createElement(t), props); e.append(...hijos.filter(Boolean)); return e; }
  const enlace = (href, texto) => el("a", { href, textContent: texto, target: "_blank", rel: "noopener nofollow" });
  const archivo = r => /^[A-Za-z0-9-]+\.webp$/.test(r || "") ? `${SB}/storage/v1/object/public/mapa/${r}` : "";
  const DISENOS = JSON.parse(document.getElementById("clientes-datos")?.textContent || "{}");
  const propio = (grupo, n) => { const k = Object.keys(DISENOS[grupo] || {}).find(k => plano(n.nombre).startsWith(plano(k))); return k ? `${BASE}assets/${grupo}/${DISENOS[grupo][k]}` : ""; };
  const foto = (img, ruta) => pedir("/storage/v1/object/sign/perfiles/" + ruta.split("/").map(encodeURIComponent).join("/"), { expiresIn: 3600 }).then(d => { img.src = SB + "/storage/v1" + (d.signedURL || d.signedUrl); img.hidden = false; }).catch(() => {});
  async function ficha(n) {
    popup?.remove();
    const caja = el("div", { className: "punto" }, el("strong", { textContent: n.nombre }));
    const mio = popup = new ml.Popup({ offset: 16, maxWidth: "320px", focusAfterOpen: explorando, locale: { "Popup.Close": T.cerrar } }).setLngLat([n.lng, n.lat]).setDOMContent(caja).addTo(mapa);
    let f = n;
    if (!n.completo) try { f = await pedir("/rest/v1/rpc/globo_ficha", { p_id: n.id }); if (!f) throw 0; Object.assign(n, f, { completo: true }); } catch { caja.append(el("p", { textContent: T.error })); return; }
    if (mio !== popup) return;
    const img = archivo(f.imagen) || propio("banners", f), logo = archivo(f.logo) || (/^data:image\/(webp|png|jpeg);base64,/.test(f.logo_datos || "") ? f.logo_datos : "") || (img ? "" : propio("logos", f));
    if (/^#[0-9a-f]{6}$/i.test(f.color || "")) { caja.style.setProperty("--marca", f.color); caja.classList.add("con-marca"); }
    const wa = /^\+?\d{8,15}$/.test(f.whatsapp || ""), ig = /^[\w.]{1,30}$/.test(f.instagram || ""), quien = f.responsable && el("img", { alt: "", hidden: true, width: 28, height: 28 });
    caja.replaceChildren(...[
      img && el("img", { className: "punto__foto", src: img, alt: "", onerror: e => e.target.remove() }), logo && el("img", { className: "punto__logo", src: logo, alt: "", onerror: e => e.target.remove() }),
      el("span", { className: "punto__tipo", textContent: T[f.tipo] }), el("strong", { textContent: f.nombre }),
      el("p", { textContent: [f.rubro, f.ciudad].filter(Boolean).join(" · ") }),
      f.tipo === "hecho" && f.usa_software && el("p", { textContent: T.software }),
      f.servicios?.length && el("p", { textContent: f.servicios.map(s => T[s]).filter(Boolean).join(", ") }),
      f.historia && el("p", { className: "punto__historia", textContent: f.historia }), f.horarios && el("p", { textContent: f.horarios }), f.direccion && el("p", { textContent: f.direccion }),
      el("p", { className: "punto__links" }, /^https?:\/\/[^\s"'<>]+$/i.test(f.web || "") && enlace(f.web, T.web), wa && enlace("https://wa.me/" + f.whatsapp.replace("+", ""), "WhatsApp"), ig && enlace(`https://www.instagram.com/${f.instagram}/`, "Instagram"),
        f.direccion && enlace(`https://www.google.com/maps/search/?api=1&query=${+f.lat},${+f.lng}`, T.llegar)),
      quien && el("p", { className: "punto__quien" }, quien, T.por + f.responsable)].filter(Boolean));
    if (quien && f.responsable_foto) foto(quien, f.responsable_foto);
    // Con la foto y la historia la ficha crece: el mapa se corre para que entre entera
    if (explorando) setTimeout(() => { if (mio !== popup) return; const r = caja.getBoundingClientRect(), a = r.top - 150; if (a < 0) mapa.panBy([0, a], { duration: quieto ? 0 : 350 }); }, 350);
  }

  function cargar(url, css) {
    return new Promise((ok, no) => { const e = css ? el("link", { rel: "stylesheet", href: url }) : el("script", { src: url }); e.onload = ok; e.onerror = no; document.head.append(e); });
  }
  const LIB = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.0/dist/maplibre-gl.";
  const iniciar = Promise.all([PUNTOS, fetch("https://tiles.openfreemap.org/styles/dark").then(r => r.json()), cargar(LIB + "js"), cargar(LIB + "css", true)]);
  PUNTOS.then(l => {
    const zonas = paradas(l); RUTA = ruta(zonas); todos = l; suman = ordenar(l.filter(n => n.tipo !== "hecho"), zonas); tam = suman.map(() => 0);
    // Los textos hablan solo de lo que hay
    if (!suman.length) viaje.querySelectorAll("[data-si=suman]").forEach(x => x.remove());
    if (l.length === suman.length) viaje.querySelectorAll("[data-si=hechos]").forEach(x => x.remove());
    textos = [...viaje.querySelectorAll("article[data-en]")]; ultimo = -1;
  });
  textos = [...viaje.querySelectorAll("article[data-en]")];
  addEventListener("scroll", medir, { passive: true }); addEventListener("resize", () => { medir(); ultimo = -1; });
  medir(); va = meta; cuadro();
  $(".explorar").addEventListener("click", () => explorar(true)); $(".volver").addEventListener("click", () => explorar(false));
  addEventListener("keydown", e => e.key === "Escape" && explorando && explorar(false));

  iniciar.then(([, base]) => {
    ml = window.maplibregl;
    mapa = new ml.Map({ container: $("#mapa"), style: estilo(base), ...camara(va), maxPitch: 75, maxZoom: 18, attributionControl: false, fadeDuration: 150 });
    MANOS.forEach(m => mapa[m].disable()); mapa.getCanvas().tabIndex = -1;
    mapa.addControl(new ml.AttributionControl({ compact: true }), "bottom-right");
    mapa.once("style.load", () => {
      for (let f = 0; f < FASES; f++) { mapa.addImage("pin-" + f, pin(f), { pixelRatio: 2 }); mapa.addImage("punto-" + f, redondel(f), { pixelRatio: 2 }); }
      const hechos = todos.filter(n => n.tipo === "hecho"), LETRA = { "text-font": ["Noto Sans Bold"], "text-size": 14, "text-offset": [0, .5], "text-anchor": "top", "text-optional": true }, TINTA = { "text-color": "#fff", "text-halo-color": "#050608", "text-halo-width": 1.6 };
      mapa.addSource("hechos", { type: "geojson", data: geo(hechos) }); mapa.addSource("suman", { type: "geojson", data: geo(suman) });
      mapa.addLayer({ id: "suma", type: "symbol", source: "suman", maxzoom: 11.8, layout: { "icon-image": ["concat", "punto-", ["get", "fase"]], "icon-allow-overlap": true, "icon-ignore-placement": true, "icon-size": ["interpolate", ["linear"], ["zoom"], 2, .7, 4, 1.1, 11, 1.3] }, paint: { "icon-opacity": ["min", 1, TAM] } });
      mapa.addLayer({ id: "hecho", type: "symbol", source: "hechos", layout: { "icon-image": ["concat", "pin-", ["get", "fase"]], "icon-anchor": "bottom", "icon-allow-overlap": true, "icon-size": ["interpolate", ["linear"], ["zoom"], 1, .42, 6, .8, 12, 1], "text-field": ["step", ["zoom"], "", 5.6 + z, ["get", "nombre"]], ...LETRA }, paint: TINTA });
      mapa.addLayer({ id: "suma-pin", type: "symbol", source: "suman", minzoom: 11.2, layout: { "icon-image": ["concat", "pin-", ["get", "fase"]], "icon-anchor": "bottom", "icon-allow-overlap": true, "icon-size": .84, "text-field": ["get", "nombre"], ...LETRA }, paint: { "icon-opacity": ["min", 1, TAM], "text-opacity": ["min", 1, TAM], ...TINTA } });
      const CAPAS = ["hecho", "suma-pin", "suma"], cerca = e => mapa.queryRenderedFeatures([[e.point.x - 5, e.point.y - 5], [e.point.x + 5, e.point.y + 5]], { layers: CAPAS }).find(f => f.source === "hechos" || tam[f.id] > 0);
      mapa.on("click", e => { const f = cerca(e); if (f) ficha((f.source === "hechos" ? hechos : suman)[f.id]); });
      mapa.on("mousemove", e => mapa.getCanvas().style.cursor = cerca(e) ? "pointer" : explorando ? "grab" : "");
      const plegar = () => viaje.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
      plegar(); mapa.once("load", plegar); mapa.once("idle", plegar);
      listo = true; ultimo = -1; viaje.classList.add("listo");
      if (!quieto) setInterval(() => { const r = viaje.getBoundingClientRect(); if (!document.hidden && r.top < innerHeight && r.bottom > 0) { pulso++; mapa.triggerRepaint(); } }, 100);   // diez veces por segundo alcanza; si no se ve, descansa
    });
  }).catch(() => viaje.classList.add("sin-mapa"));
})();
