// Datos del proyecto de Supabase (Supabase > Project Settings > API).
// La clave "publishable" o "anon" es PÚBLICA por diseño: la seguridad la ponen
// las reglas de la base (supabase/01-esquema.sql), el código de 2 pasos y Cloudflare Access.
// NUNCA pegar acá la clave "secret" ni la "service_role".
window.VECTYO_CONFIG = {
  supabaseUrl: 'https://rauekiejjkxgfoyicyhy.supabase.co',
  supabaseKey: 'sb_publishable_8NV1VqnKM6fKALVgSIyCUw_2zN5BGgx',
  minutosInactividad: 480, // 8 horas sin uso y pide entrar de nuevo
  // Botones para entrar o crear la cuenta, en este orden. Poner solo los que ya estén
  // activados en Supabase > Authentication > Sign In / Providers (ver INSTALACION.md → "Entrar con Google").
  // Opciones: 'google', 'facebook', 'azure' (Microsoft), 'github', 'apple', 'celular' (SMS).
  accesos: ['google'], // Google activado en Supabase el 2026-12-02
  // ID de cliente de Google (Google Cloud > proyecto "vectyo" > Google Auth Platform > Clientes).
  // Es PÚBLICO por diseño (va en la página). Con esto, "Seguir con Google" usa el botón oficial de
  // Google dentro de la web y la ventana dice "Continuar a vectyo.com" (no supabase.co).
  // El SECRETO del cliente NO va acá: va solo en Supabase > Providers > Google.
  googleClientId: '393043273369-5bj1gf59qtsr3v0t49in9kavccduhilq.apps.googleusercontent.com',
  // Link del Drive con el material de Vectyo (pilar "¿Cómo trabaja Vectyo?" en Work Now). Vacío = "te lo pasa Luciano".
  driveEquipo: 'https://drive.google.com/drive/folders/1blTEo5dZ1ocdDWEj9iA5Th4ly4MzrKS5?usp=sharing', // cargado el 2026-12-03
  // Link del ZIP "Skills de Vectyo" (academia/Skills de Vectyo.zip) en la carpeta del EQUIPO del Drive. Vacío: la academia avisa que falta.
  driveSkills: '',
  ia: false, // poner true cuando la función "ia" esté publicada en Supabase (ver INSTALACION.md → IA)
};
