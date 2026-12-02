import type { ResultadoOperacion } from '@/types';
import { ErrorApi } from './errores';

/**
 * Las escrituras devuelven ResultadoOperacion (igual que los repositorios locales) para que los
 * formularios muestren el mensaje y los errores por campo que envía el backend.
 */
export async function comoResultado<T>(
  operacion: () => Promise<T>,
  mensajeExito: string,
  traducirCampo: (campo: string) => string = (campo) => campo,
): Promise<ResultadoOperacion<T>> {
  try {
    return { ok: true, mensaje: mensajeExito, dato: await operacion() };
  } catch (error) {
    if (!(error instanceof ErrorApi)) throw error;
    const errores = error.errores
      ? Object.fromEntries(Object.entries(error.errores).map(([campo, msg]) => [traducirCampo(campo), msg]))
      : undefined;
    return { ok: false, mensaje: error.message, dato: null, errores };
  }
}

/** Para lecturas por id: un 404 significa "no existe", no un error de la aplicación. */
export async function nuloSi404<T>(operacion: () => Promise<T>): Promise<T | null> {
  try {
    return await operacion();
  } catch (error) {
    if (error instanceof ErrorApi && error.status === 404) return null;
    throw error;
  }
}
