import { entorno } from '@/config/entorno';
import { EVENTO_SESION_EXPIRADA, guardarToken, leerToken } from '../sesionAlmacen';
import { ErrorApi } from './errores';

type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Parametros = Record<string, string | number | boolean | undefined>;

interface OpcionesPeticion {
  metodo?: Metodo;
  cuerpo?: unknown;
  parametros?: Parametros;
  timeoutMs?: number;
  signal?: AbortSignal;
  reintentarConRenovacion?: boolean;
}

type OpcionesSinCuerpo = Omit<OpcionesPeticion, 'metodo' | 'cuerpo'>;

const TIMEOUT_POR_DEFECTO_MS = 10000;
const RUTA_RENOVACION = '/auth/refresh';

function construirUrl(ruta: string, parametros?: Parametros): string {
  const base = /^https?:\/\//.test(entorno.apiUrl) ? '' : window.location.origin;
  const url = new URL(`${base}${entorno.apiUrl}${ruta}`);
  Object.entries(parametros ?? {}).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== '') url.searchParams.set(clave, String(valor));
  });
  return url.toString();
}

async function ejecutar(ruta: string, opciones: OpcionesPeticion, conToken = true): Promise<Response> {
  const { metodo = 'GET', cuerpo, parametros, timeoutMs = TIMEOUT_POR_DEFECTO_MS, signal } = opciones;

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), timeoutMs);
  const abortarExterno = () => controlador.abort();
  signal?.addEventListener('abort', abortarExterno);

  const cabeceras: Record<string, string> = { Accept: 'application/json' };
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
  const token = conToken ? leerToken() : null;
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  try {
    // credentials 'include': necesario para que el navegador envíe la cookie HttpOnly de renovación.
    return await fetch(construirUrl(ruta, parametros), {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      credentials: 'include',
      signal: controlador.signal,
    });
  } catch (error) {
    const abortado = error instanceof DOMException && error.name === 'AbortError';
    throw new ErrorApi(
      0,
      abortado ? 'TIEMPO_AGOTADO' : 'SIN_CONEXION',
      abortado ? 'El servidor tardó demasiado en responder.' : 'No se pudo conectar con el servidor.',
    );
  } finally {
    clearTimeout(temporizador);
    signal?.removeEventListener('abort', abortarExterno);
  }
}

async function errorDesde(respuesta: Response): Promise<ErrorApi> {
  const cuerpo: unknown = await respuesta.json().catch(() => null);
  const datos = cuerpo && typeof cuerpo === 'object' ? (cuerpo as Record<string, unknown>) : {};
  const errores =
    datos.errores && typeof datos.errores === 'object' ? (datos.errores as Record<string, string>) : undefined;
  return new ErrorApi(
    respuesta.status,
    typeof datos.codigo === 'string' ? datos.codigo : `HTTP_${respuesta.status}`,
    typeof datos.mensaje === 'string' ? datos.mensaje : 'La solicitud no pudo completarse.',
    errores,
  );
}

let renovacionEnCurso: Promise<unknown> | null = null;

/**
 * Pide un nuevo JWT usando la cookie de renovación. Si varias peticiones reciben 401 al mismo tiempo,
 * todas esperan esta misma promesa (una sola llamada a /auth/refresh). Devuelve el cuerpo de la
 * respuesta o null si no hay sesión que renovar.
 */
export function renovarSesion(): Promise<unknown> {
  renovacionEnCurso ??= (async () => {
    try {
      const respuesta = await ejecutar(RUTA_RENOVACION, { metodo: 'POST' }, false);
      if (!respuesta.ok) {
        guardarToken(null);
        return null;
      }
      const datos: unknown = await respuesta.json();
      const token = datos && typeof datos === 'object' ? (datos as Record<string, unknown>).accessToken : null;
      guardarToken(typeof token === 'string' ? token : null);
      return typeof token === 'string' ? datos : null;
    } catch {
      guardarToken(null);
      return null;
    } finally {
      renovacionEnCurso = null;
    }
  })();
  return renovacionEnCurso;
}

export async function peticion<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const habiaSesion = leerToken() !== null;
  let respuesta = await ejecutar(ruta, opciones);

  if (respuesta.status === 401 && habiaSesion && opciones.reintentarConRenovacion !== false) {
    const renovada = await renovarSesion();
    if (renovada) {
      respuesta = await ejecutar(ruta, opciones);
    } else {
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }
  }

  if (!respuesta.ok) throw await errorDesde(respuesta);
  if (respuesta.status === 204) return undefined as T;

  try {
    return (await respuesta.json()) as T;
  } catch {
    throw new ErrorApi(respuesta.status, 'RESPUESTA_INVALIDA', 'El servidor envió una respuesta que no es JSON.');
  }
}

export const http = {
  get: <T>(ruta: string, opciones?: OpcionesSinCuerpo) => peticion<T>(ruta, { ...opciones, metodo: 'GET' }),
  post: <T>(ruta: string, cuerpo?: unknown, opciones?: OpcionesSinCuerpo) =>
    peticion<T>(ruta, { ...opciones, metodo: 'POST', cuerpo }),
  put: <T>(ruta: string, cuerpo?: unknown, opciones?: OpcionesSinCuerpo) =>
    peticion<T>(ruta, { ...opciones, metodo: 'PUT', cuerpo }),
  delete: <T>(ruta: string, opciones?: OpcionesSinCuerpo) => peticion<T>(ruta, { ...opciones, metodo: 'DELETE' }),
};
