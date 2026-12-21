// Piezas compartidas de las vistas: tarjetas de números, gráfico de líneas interactivo, canales, anillos.
import { ico } from './iconos.js';
import * as fx from './fx.js';

export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const kpi = (et, val, chip, cls = 'az') => `<div class="kpi glass" data-reveal><div class="eti">${et}</div><b>${val}</b><span class="chip ${cls}">${chip}</span></div>`;
export const can = c => `<span class="can c-${c}">${ico({ wa: 'wa', ig: 'ig', fb: 'fb', web: 'web', tt: 'tiktok' }[c])}</span>`;
export const usd = n => 'USD ' + fx.fmt(n);
export const cab = (t, p, der = '') => `<div class="cab"><div><h1 class="tit-v">${t}</h1><p>${p}</p></div><div class="der">${der}</div></div>`;

// el título de cada vista entra letra por letra
export function titulo() {} // sin animación letra por letra: el título aparece con la vista

// anillo de puntaje
export function anillo(v, max = 100, color = 'var(--azul)', r = 20) {
  const L = 2 * Math.PI * r;
  return `<svg viewBox="0 0 ${r * 2 + 8} ${r * 2 + 8}"><circle cx="${r + 4}" cy="${r + 4}" r="${r}" fill="none" stroke="rgba(120,130,170,.18)" stroke-width="5"/><circle class="arc" cx="${r + 4}" cy="${r + 4}" r="${r}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L}" data-l="${L}" data-p="${v / max}"/></svg>`;
}
export function animarAnillos(raiz, retraso = 200) {
  $$('.arc', raiz).forEach((a, i) => { const L = +a.dataset.l; setTimeout(() => fx.resorte({ desde: L, hasta: L * (1 - a.dataset.p), rigidez: 80, amort: 12, alCambiar: x => a.style.strokeDashoffset = x }), retraso + i * 60); });
}

// curva suave (Catmull-Rom → Bézier)
export function curva(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

// gráfico de líneas que se dibuja, con guía y globo al pasar el mouse
export function grafLinea(el, { series, labels, alto = 220, marcas = [] }) {
  const W = el.clientWidth || 600, pad = 10, base = alto - 24;
  const max = Math.max(...series.flatMap(s => s.v)) * 1.18;
  const X = i => pad + i * (W - pad * 2) / (labels.length - 1), Y = v => base - v / max * (base - 14);
  const id = 'g' + Math.random().toString(36).slice(2, 7);
  let svg = `<svg viewBox="0 0 ${W} ${alto}" height="${alto}"><defs>${series.map((s, k) => `<linearGradient id="${id}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".28"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join('')}</defs>`;
  [.25, .5, .75, 1].forEach(f => svg += `<line x1="${pad}" x2="${W - pad}" y1="${base - f * (base - 14)}" y2="${base - f * (base - 14)}" stroke="var(--linea)"/>`);
  series.forEach((s, k) => {
    const pts = s.v.map((v, i) => [X(i), Y(v)]), d = curva(pts);
    if (s.area !== false && k === 0) svg += `<path class="ar" d="${d} L${X(s.v.length - 1)},${base} L${X(0)},${base} Z" fill="url(#${id}${k})" opacity="0"/>`;
    svg += `<path class="ln" d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.ancho || 2.6}" stroke-linecap="round" ${s.punteada ? 'stroke-dasharray="5 5"' : ''}/>`;
  });
  marcas.forEach(([i, t]) => svg += `<g class="mc" opacity="0"><circle cx="${X(i)}" cy="${Y(series[0].v[i])}" r="6" fill="#fff" stroke="${series[0].color}" stroke-width="2.6"/><rect x="${X(i) - 50}" y="${Math.max(2, Y(series[0].v[i]) - 34)}" width="100" height="21" rx="10.5" fill="#14237A"/><text x="${X(i)}" y="${Math.max(2, Y(series[0].v[i]) - 34) + 14.5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" font-family="Inter">${t}</text></g>`);
  labels.forEach((l, i) => { if (labels.length < 12 || i % 4 === 0) svg += `<text x="${X(i)}" y="${alto - 4}" text-anchor="middle" font-size="10.5" fill="var(--suave)" font-family="Inter">${l}</text>`; });
  series.forEach((s, k) => svg += `<circle class="pt${k}" r="5" fill="#fff" stroke="${s.color}" stroke-width="2.5" opacity="0"/>`);
  el.innerHTML = svg + '</svg><i class="guia"></i><div class="tip glass"></div>';
  el.classList.add('graf');
  // se dibuja
  $$('.ln', el).forEach((p, k) => { const L = p.getTotalLength(); p.style.strokeDasharray = p.getAttribute('stroke-dasharray') ? '' : L; if (!p.getAttribute('stroke-dasharray')) p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1600, delay: 150 + k * 180, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' }); else p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 400, fill: 'both' }); });
  $$('.ar', el).forEach(a => a.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 700, fill: 'forwards' }));
  $$('.mc', el).forEach((m, i) => m.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 1300 + i * 250, fill: 'forwards', easing: 'cubic-bezier(.34,1.56,.64,1)' }));
  const guia = $('.guia', el), tip = $('.tip', el), ptsC = series.map((_, k) => $('.pt' + k, el));
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
    const i = Math.round(fx.clamp((x - pad) / (W - pad * 2)) * (labels.length - 1));
    const px = X(i) / W * r.width;
    el.classList.add('hov'); guia.style.left = px + 'px';
    tip.style.left = px + 'px'; tip.style.top = Y(series[0].v[i]) / alto * r.height - 8 + 'px';
    tip.innerHTML = `<b>${labels[i]}</b>` + series.map(s => `<span style="color:${s.color}">●</span> ${s.nombre}: <b style="display:inline">${s.fmt ? s.fmt(s.v[i]) : s.v[i]}</b>`).join('<br>');
    series.forEach((s, k) => { ptsC[k].setAttribute('cx', X(i)); ptsC[k].setAttribute('cy', Y(s.v[i])); ptsC[k].setAttribute('opacity', 1); });
  });
  el.addEventListener('pointerleave', () => { el.classList.remove('hov'); ptsC.forEach(p => p.setAttribute('opacity', 0)); });
}

// barras que crecen con resorte
export function crecer(raiz, sel = '.barra i', retraso = 250) {
  $$(sel, raiz).forEach((b, i) => { const w = b.dataset.w; setTimeout(() => fx.resorte({ desde: 0, hasta: +w, rigidez: 90, amort: 13, alCambiar: x => b.style.width = Math.max(0, x) + '%' }), retraso + i * 70); });
}

// avatar: la foto si la tiene, si no las iniciales con su color
export const av = (p, cls = '') => p && p.foto ? `<span class="av foto ${cls}"><img src="${p.foto}" alt=""></span>` : `<span class="av ${p ? p.color : ''} ${cls}">${p ? p.ini : '?'}</span>`;
export const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const vacio = (t, i = 'check') => `<div class="vacio">${ico(i)}<span>${t}</span></div>`;
export const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
export const espera = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim() : `${m} min`;
