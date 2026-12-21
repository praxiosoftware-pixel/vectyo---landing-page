// Estado compartido entre los paneles (administrativo, empleado, cliente) y el sitio, guardado en el navegador.
// En la versión real esto vive en la base de datos (Supabase); acá alcanza con localStorage para probar.
const CLAVE = 'babel-v2';
const subs = new Set();
let estado = leer();

function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } }
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); return true; }
  catch (e) { console.warn('El navegador no tiene más lugar para guardar', e); return false; }
}
export const get = (k, def) => (k in estado ? estado[k] : def);
export function set(k, v) { estado[k] = v; const ok = guardar(); subs.forEach(f => f(k, v)); return ok; }
export function on(f) { subs.add(f); return () => subs.delete(f); }
export function reset() { localStorage.removeItem(CLAVE); estado = {}; subs.forEach(f => f('*')); }
// otra pestaña cambió algo (por ejemplo, el panel publicó una salida y el sitio está abierto)
addEventListener('storage', e => { if (e.key !== CLAVE) return; estado = leer(); subs.forEach(f => f('*')); });

// achica una imagen subida para que entre en el navegador (en la versión real va a un depósito de archivos)
export function achicar(file, max = 1400, calidad = .82) {
  return new Promise((ok, mal) => {
    const r = new FileReader();
    r.onerror = mal;
    r.onload = () => { const im = new Image(); im.onerror = mal; im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', calidad));
    }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}
