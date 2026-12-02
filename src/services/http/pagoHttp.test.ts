// @vitest-environment node
// Mismo motivo que en clienteHttp.test.ts: el fetch de Node no acepta el AbortSignal de jsdom.
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { http as mock, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { SolicitudPago } from '@/types';
import { pagoHttp } from './pagoHttp';

vi.mock('@/config/entorno', () => ({
  entorno: { modoDatos: 'http', apiUrl: 'http://api.test/api/v1', latenciaMs: 0 },
}));

vi.stubGlobal('window', Object.assign(new EventTarget(), { location: { origin: 'http://localhost' } }));

const API = 'http://api.test/api/v1';
const servidor = setupServer();

beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());

const solicitud: SolicitudPago = {
  items: [{ productoId: 'TC001', cantidad: 1 }],
  cliente: { nombre: 'Ana', apellidos: 'Pérez', email: 'ana@gmail.com' },
  envio: { calle: 'Calle 1', region: 'RM', comuna: 'Santiago' },
  medioPago: 'prueba-rechazo',
};

const boletaRechazada = {
  id: 'uuid-9', numero: 9, fecha: '2026-11-29T15:00:00Z', runCliente: null,
  cliente: { nombre: 'Ana', apellidos: 'Pérez', email: 'ana@gmail.com' },
  envio: { calle: 'Calle 1', departamento: null, region: 'RM', comuna: 'Santiago', indicaciones: null },
  items: [{ productoId: 'TC001', nombre: 'Torta', precioUnitario: 45000, cantidad: 1, imagen: null }],
  cupon: null, tipoDescuento: 'NINGUNO', subtotal: 45000, descuento: 0, total: 45000,
  medioPago: 'PRUEBA_RECHAZO', estado: 'RECHAZADA', motivoRechazo: 'Rechazado por el emisor',
};

it('una boleta rechazada se informa como fallo, pero con la orden para mostrar el detalle', async () => {
  servidor.use(mock.post(`${API}/boletas`, () => HttpResponse.json(boletaRechazada, { status: 201 })));

  const resultado = await pagoHttp.procesarPago(solicitud);

  expect(resultado.ok).toBe(false);
  expect(resultado.mensaje).toBe('Rechazado por el emisor');
  expect(resultado.dato?.id).toBe('uuid-9');
});

it('los errores de validación del backend llegan con el nombre de campo del formulario', async () => {
  servidor.use(
    mock.post(`${API}/boletas`, () =>
      HttpResponse.json(
        { codigo: 'VALIDACION', mensaje: 'Revisa los campos marcados.', errores: { 'cliente.email': 'Correo inválido' } },
        { status: 400 },
      ),
    ),
  );

  const resultado = await pagoHttp.procesarPago(solicitud);

  expect(resultado.ok).toBe(false);
  expect(resultado.errores).toEqual({ email: 'Correo inválido' });
});
