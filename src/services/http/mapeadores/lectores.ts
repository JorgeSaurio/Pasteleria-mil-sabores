import type { Pagina } from '@/types';
import { ErrorApi } from '../errores';

/**
 * Lectores defensivos: toda respuesta del servidor se trata como `unknown` y se valida campo a campo
 * antes de convertirla al tipo del dominio. Si el backend cambia un contrato, el error aparece aquí
 * con un mensaje claro y no como un fallo extraño dentro de un componente.
 */
export type Objeto = Record<string, unknown>;

export function respuestaInvalida(detalle: string): never {
  throw new ErrorApi(0, 'RESPUESTA_INVALIDA', `Respuesta inesperada del servidor (${detalle}).`);
}

export function objeto(valor: unknown, contexto: string): Objeto {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) respuestaInvalida(contexto);
  return valor as Objeto;
}

export function texto(o: Objeto, campo: string): string {
  const valor = o[campo];
  if (typeof valor !== 'string') respuestaInvalida(campo);
  return valor;
}

export function textoOpcional(o: Objeto, campo: string): string | undefined {
  const valor = o[campo];
  if (valor === null || valor === undefined) return undefined;
  if (typeof valor !== 'string') respuestaInvalida(campo);
  return valor;
}

export function numero(o: Objeto, campo: string): number {
  const valor = o[campo];
  if (typeof valor !== 'number' || !Number.isFinite(valor)) respuestaInvalida(campo);
  return valor;
}

export function numeroOpcional(o: Objeto, campo: string): number | undefined {
  const valor = o[campo];
  if (valor === null || valor === undefined) return undefined;
  return numero(o, campo);
}

export function booleano(o: Objeto, campo: string): boolean {
  const valor = o[campo];
  if (typeof valor !== 'boolean') respuestaInvalida(campo);
  return valor;
}

/** Solo se aceptan imágenes https:// (bloquea esquemas como javascript: o data:). */
export function urlImagenSegura(valor: string | undefined): string {
  return valor && /^https:\/\//i.test(valor.trim()) ? valor.trim() : '';
}

export function lista<T>(valor: unknown, mapear: (item: unknown) => T, contexto: string): T[] {
  if (!Array.isArray(valor)) respuestaInvalida(contexto);
  return valor.map(mapear);
}

export function pagina<T>(valor: unknown, mapear: (item: unknown) => T, contexto: string): Pagina<T> {
  const o = objeto(valor, contexto);
  return {
    items: lista(o.items, mapear, `${contexto}.items`),
    total: numero(o, 'total'),
    pagina: numero(o, 'pagina'),
    tamanoPagina: numero(o, 'tamanoPagina'),
  };
}

/** Busca la clave del valor en un diccionario; útil para traducir enums del backend al front. */
export function traducir<T extends string>(o: Objeto, campo: string, tabla: Record<string, T>): T {
  const valor = texto(o, campo);
  const traducido = tabla[valor];
  if (!traducido) respuestaInvalida(`${campo}=${valor}`);
  return traducido;
}
