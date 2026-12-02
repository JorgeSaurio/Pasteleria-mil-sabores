// @vitest-environment node
// jsdom reemplaza AbortSignal por uno propio que el fetch de Node rechaza; aquí se usa el entorno
// node con un window mínimo (solo eventos), suficiente para el cliente HTTP.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { http as mock, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { EVENTO_SESION_EXPIRADA, guardarToken, leerToken } from '../sesionAlmacen';
import { peticion, renovarSesion } from './clienteHttp';
import { ErrorApi } from './errores';

vi.mock('@/config/entorno', () => ({
  entorno: { modoDatos: 'http', apiUrl: 'http://api.test/api/v1', latenciaMs: 0 },
}));

vi.stubGlobal('window', Object.assign(new EventTarget(), { location: { origin: 'http://localhost' } }));

const API = 'http://api.test/api/v1';
const servidor = setupServer();

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  servidor.resetHandlers();
  guardarToken(null);
});
afterAll(() => servidor.close());

describe('clienteHttp', () => {
  it('envía el JWT en el encabezado Authorization', async () => {
    guardarToken('token-valido');
    let autorizacion: string | null = null;
    servidor.use(
      mock.get(`${API}/boletas`, ({ request }) => {
        autorizacion = request.headers.get('Authorization');
        return HttpResponse.json({ ok: true });
      }),
    );

    await peticion('/boletas');

    expect(autorizacion).toBe('Bearer token-valido');
  });

  it('renueva el token una sola vez y reintenta cuando varias peticiones reciben 401', async () => {
    guardarToken('token-vencido');
    let renovaciones = 0;
    servidor.use(
      mock.get(`${API}/boletas`, ({ request }) =>
        request.headers.get('Authorization') === 'Bearer token-nuevo'
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({ codigo: 'TOKEN_INVALIDO', mensaje: 'Expiró' }, { status: 401 }),
      ),
      mock.post(`${API}/auth/refresh`, () => {
        renovaciones += 1;
        return HttpResponse.json({ accessToken: 'token-nuevo' });
      }),
    );

    const resultados = await Promise.all([peticion('/boletas'), peticion('/boletas')]);

    expect(resultados).toEqual([{ ok: true }, { ok: true }]);
    expect(renovaciones).toBe(1);
    expect(leerToken()).toBe('token-nuevo');
  });

  it('avisa que la sesión expiró si la renovación falla', async () => {
    guardarToken('token-vencido');
    const alExpirar = vi.fn();
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    servidor.use(
      mock.get(`${API}/boletas`, () => HttpResponse.json({ codigo: 'TOKEN_INVALIDO', mensaje: 'Expiró' }, { status: 401 })),
      mock.post(`${API}/auth/refresh`, () => HttpResponse.json({ codigo: 'SIN_SESION' }, { status: 401 })),
    );

    await expect(peticion('/boletas')).rejects.toBeInstanceOf(ErrorApi);

    expect(alExpirar).toHaveBeenCalledTimes(1);
    expect(leerToken()).toBeNull();
    window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  });

  it('convierte el cuerpo de error del backend en un ErrorApi con errores por campo', async () => {
    servidor.use(
      mock.post(`${API}/productos`, () =>
        HttpResponse.json(
          { codigo: 'VALIDACION', mensaje: 'Revisa los campos marcados.', errores: { precio: 'Obligatorio' } },
          { status: 400 },
        ),
      ),
    );

    const error = await peticion('/productos', { metodo: 'POST', cuerpo: {} }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ErrorApi);
    expect(error).toMatchObject({ status: 400, codigo: 'VALIDACION', errores: { precio: 'Obligatorio' } });
  });

  it('informa sin conexión cuando el servidor no responde', async () => {
    servidor.use(mock.get(`${API}/productos`, () => HttpResponse.error()));

    await expect(peticion('/productos')).rejects.toMatchObject({ codigo: 'SIN_CONEXION' });
  });

  it('renovarSesion devuelve null cuando no hay cookie de renovación', async () => {
    servidor.use(mock.post(`${API}/auth/refresh`, () => HttpResponse.json({ codigo: 'SIN_SESION' }, { status: 401 })));

    await expect(renovarSesion()).resolves.toBeNull();
  });
});
