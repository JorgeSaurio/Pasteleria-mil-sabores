import { describe, expect, it } from 'vitest';
import type { SolicitudPago } from '@/types';
import { aOrden, aSolicitudBoletaDto } from './ordenMapeador';
import { aProducto } from './productoMapeador';
import { aSesion, aUsuarioDto } from './usuarioMapeador';

const productoApi = {
  id: 'TC001',
  nombre: 'Torta',
  categoriaId: 'tortas-cuadradas',
  precio: 45000,
  precioOferta: null,
  imagen: 'https://objectstorage.sa-santiago-1.oraclecloud.com/x.png',
  descripcion: 'Rica',
  stock: 3,
  stockCritico: 5,
};

describe('mapeadores HTTP', () => {
  it('convierte un producto del backend y omite precioOferta nulo', () => {
    const producto = aProducto(productoApi);

    expect(producto.id).toBe('TC001');
    expect(producto).not.toHaveProperty('precioOferta');
  });

  it('descarta imágenes con esquemas peligrosos como javascript:', () => {
    expect(aProducto({ ...productoApi, imagen: 'javascript:alert(1)' }).imagen).toBe('');
  });

  it('rechaza respuestas malformadas con un error claro', () => {
    expect(() => aProducto({ ...productoApi, precio: '45000' })).toThrowError(/precio/);
    expect(() => aProducto(null)).toThrowError(/Respuesta inesperada/);
  });

  it('traduce el rol del backend al formato del front', () => {
    const sesion = aSesion({
      accessToken: 'jwt',
      expiraEn: '2026-11-29T15:15:00Z',
      usuario: {
        run: '111111111', nombre: 'Pedro', apellidos: 'G', email: 'c@gmail.com',
        region: 'RM', comuna: 'Stgo', direccion: 'Calle 1', rol: 'VENDEDOR', fechaNacimiento: null,
      },
    });

    expect(sesion.token).toBe('jwt');
    expect(sesion.usuario.rol).toBe('Vendedor');
  });

  it('rechaza un rol desconocido', () => {
    expect(() =>
      aSesion({ accessToken: 'jwt', usuario: { run: '1', nombre: 'a', apellidos: 'b', email: 'c', region: 'r', comuna: 'c', direccion: 'd', rol: 'ROOT' } }),
    ).toThrowError(/rol/);
  });

  it('envía el rol solo cuando corresponde y no manda contraseñas vacías', () => {
    const dto = aUsuarioDto({ nombre: 'Ana', rol: 'Administrador', password: '' }, false);

    expect(dto.rol).toBeUndefined();
    expect(dto.password).toBeUndefined();
    expect(aUsuarioDto({ rol: 'Administrador' }, true).rol).toBe('ADMINISTRADOR');
  });

  it('convierte una boleta con descuento por edad', () => {
    const orden = aOrden({
      id: 'uuid-1', numero: 7, fecha: '2026-11-29T15:00:00Z', runCliente: '155555556',
      cliente: { nombre: 'Rosa', apellidos: 'Muñoz', email: 'rosa@gmail.com' },
      envio: { calle: 'Av. 1', departamento: null, region: 'RM', comuna: 'Ñuñoa', indicaciones: null },
      items: [{ productoId: 'TC001', nombre: 'Torta', precioUnitario: 45000, cantidad: 1, imagen: null }],
      cupon: null, tipoDescuento: 'EDAD', subtotal: 45000, descuento: 22500, total: 22500,
      medioPago: 'TARJETA', estado: 'PAGADA', motivoRechazo: null,
    });

    expect(orden).toMatchObject({ estado: 'pagada', medioPago: 'tarjeta', tipoDescuento: 'edad', runCliente: '155555556' });
    expect(orden.envio).not.toHaveProperty('departamento');
  });

  it('nunca envía el RUN del cliente en la solicitud de compra (lo decide el servidor)', () => {
    const solicitud: SolicitudPago = {
      items: [{ productoId: 'TC001', cantidad: 2 }],
      cliente: { nombre: 'Ana', apellidos: 'P', email: 'a@gmail.com' },
      envio: { calle: 'Calle 1', region: 'RM', comuna: 'Stgo' },
      medioPago: 'prueba-rechazo',
      runCliente: '111111111',
    };

    const dto = aSolicitudBoletaDto(solicitud);

    expect(dto).not.toHaveProperty('runCliente');
    expect(dto.medioPago).toBe('PRUEBA_RECHAZO');
  });
});
