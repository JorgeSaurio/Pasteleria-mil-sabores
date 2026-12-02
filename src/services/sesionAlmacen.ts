import { entorno } from '@/config/entorno';
import type { Sesion } from '@/types';
import { CLAVES, eliminar, guardar, leer } from './local/storage';

export const EVENTO_SESION_EXPIRADA = 'mil-sabores:sesion-expirada';

// Modo http: el JWT vive solo en memoria, nunca en localStorage/sessionStorage, para que un script
// inyectado no pueda leerlo de forma persistente. Tras recargar la página se recupera con la cookie
// HttpOnly de renovación (POST /auth/refresh), que JavaScript no puede leer.
let tokenEnMemoria: string | null = null;

export function guardarToken(token: string | null): void {
  tokenEnMemoria = token;
}

export function leerToken(): string | null {
  return entorno.modoDatos === 'http' ? tokenEnMemoria : (leerSesion()?.token ?? null);
}

// Solo modo local (simulación sin backend).
export function leerSesion(): Sesion | null {
  return leer<Sesion | null>(CLAVES.sesion, null, 'sesion');
}

export function guardarSesion(sesion: Sesion): void {
  guardar(CLAVES.sesion, sesion, 'sesion');
}

export function borrarSesion(): void {
  eliminar(CLAVES.sesion, 'sesion');
}
