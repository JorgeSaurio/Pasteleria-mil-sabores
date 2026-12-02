import type { EstadoOrden, ItemOrden, MedioPago, Orden, ResultadoCupon, SolicitudPago, TipoDescuento } from '@/types';
import {
  booleano,
  lista,
  numero,
  objeto,
  texto,
  textoOpcional,
  traducir,
  urlImagenSegura,
} from './lectores';

type MedioPagoApi = 'TARJETA' | 'TRANSFERENCIA' | 'PRUEBA_RECHAZO';

const ESTADO_DESDE_API: Record<string, EstadoOrden> = { PAGADA: 'pagada', RECHAZADA: 'rechazada' };

const MEDIO_DESDE_API: Record<string, MedioPago> = {
  TARJETA: 'tarjeta',
  TRANSFERENCIA: 'transferencia',
  PRUEBA_RECHAZO: 'prueba-rechazo',
};

const MEDIO_HACIA_API: Record<MedioPago, MedioPagoApi> = {
  tarjeta: 'TARJETA',
  transferencia: 'TRANSFERENCIA',
  'prueba-rechazo': 'PRUEBA_RECHAZO',
};

const DESCUENTO_DESDE_API: Record<string, TipoDescuento | undefined> = { CUPON: 'cupon', EDAD: 'edad' };

/** Cuerpo de POST /boletas: sin precios ni RUN (los decide el servidor). */
export interface SolicitudBoletaDto {
  items: { productoId: string; cantidad: number }[];
  cupon: string | null;
  cliente: { nombre: string; apellidos: string; email: string };
  envio: { calle: string; departamento: string | null; region: string; comuna: string; indicaciones: string | null };
  medioPago: MedioPagoApi;
}

function aItem(valor: unknown): ItemOrden {
  const o = objeto(valor, 'item');
  return {
    productoId: texto(o, 'productoId'),
    nombre: texto(o, 'nombre'),
    precioUnitario: numero(o, 'precioUnitario'),
    cantidad: numero(o, 'cantidad'),
    imagen: urlImagenSegura(textoOpcional(o, 'imagen')),
  };
}

export function aOrden(valor: unknown): Orden {
  const o = objeto(valor, 'boleta');
  const cliente = objeto(o.cliente, 'cliente');
  const envio = objeto(o.envio, 'envio');

  const orden: Orden = {
    id: texto(o, 'id'),
    numero: numero(o, 'numero'),
    fecha: texto(o, 'fecha'),
    cliente: { nombre: texto(cliente, 'nombre'), apellidos: texto(cliente, 'apellidos'), email: texto(cliente, 'email') },
    envio: {
      calle: texto(envio, 'calle'),
      region: texto(envio, 'region'),
      comuna: texto(envio, 'comuna'),
    },
    items: lista(o.items, aItem, 'items'),
    subtotal: numero(o, 'subtotal'),
    descuento: numero(o, 'descuento'),
    total: numero(o, 'total'),
    medioPago: traducir(o, 'medioPago', MEDIO_DESDE_API),
    estado: traducir(o, 'estado', ESTADO_DESDE_API),
  };

  const departamento = textoOpcional(envio, 'departamento');
  const indicaciones = textoOpcional(envio, 'indicaciones');
  const runCliente = textoOpcional(o, 'runCliente');
  const cupon = textoOpcional(o, 'cupon');
  const motivoRechazo = textoOpcional(o, 'motivoRechazo');
  const tipoDescuento = DESCUENTO_DESDE_API[textoOpcional(o, 'tipoDescuento') ?? ''];

  if (departamento) orden.envio.departamento = departamento;
  if (indicaciones) orden.envio.indicaciones = indicaciones;
  if (runCliente) orden.runCliente = runCliente;
  if (cupon) orden.cupon = cupon;
  if (motivoRechazo) orden.motivoRechazo = motivoRechazo;
  if (tipoDescuento) orden.tipoDescuento = tipoDescuento;
  return orden;
}

export function aSolicitudBoletaDto(s: SolicitudPago): SolicitudBoletaDto {
  return {
    items: s.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
    cupon: s.cupon || null,
    cliente: { nombre: s.cliente.nombre, apellidos: s.cliente.apellidos, email: s.cliente.email },
    envio: {
      calle: s.envio.calle,
      departamento: s.envio.departamento || null,
      region: s.envio.region,
      comuna: s.envio.comuna,
      indicaciones: s.envio.indicaciones || null,
    },
    medioPago: MEDIO_HACIA_API[s.medioPago],
  };
}

export function aResultadoCupon(valor: unknown): ResultadoCupon {
  const o = objeto(valor, 'cupon');
  return {
    valido: booleano(o, 'valido'),
    codigo: texto(o, 'codigo'),
    porcentaje: numero(o, 'porcentaje'),
    mensaje: texto(o, 'mensaje'),
  };
}
