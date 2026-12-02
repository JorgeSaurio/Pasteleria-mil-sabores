export type ModoDatos = 'local' | 'http';

const LATENCIA_POR_DEFECTO_MS = 300;

const modoDatos: ModoDatos = import.meta.env.VITE_MODO_DATOS === 'http' ? 'http' : 'local';
const latencia = Number(import.meta.env.VITE_LATENCIA_MS ?? LATENCIA_POR_DEFECTO_MS);

export const entorno = {
  modoDatos,
  apiUrl: (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, ''),
  latenciaMs: Number.isFinite(latencia) && latencia >= 0 ? latencia : LATENCIA_POR_DEFECTO_MS,
} as const;

if (entorno.modoDatos === 'http' && !entorno.apiUrl) {
  throw new Error('VITE_MODO_DATOS=http requiere definir VITE_API_URL en el archivo .env');
}

if (entorno.apiUrl && !/^(\/|https?:\/\/)/.test(entorno.apiUrl)) {
  throw new Error('VITE_API_URL debe ser una ruta relativa (/api/v1) o una URL http(s) completa.');
}
