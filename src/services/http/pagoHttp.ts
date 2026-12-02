import type { ResultadoCupon } from '@/types';
import type { PagoRepositorio } from '../contratos/PagoRepositorio';
import { http } from './clienteHttp';
import { aOrden, aResultadoCupon, aSolicitudBoletaDto } from './mapeadores/ordenMapeador';
import { comoResultado } from './resultado';

const CUPON_VACIO: ResultadoCupon = { valido: false, codigo: '', porcentaje: 0, mensaje: '' };

/** El backend responde "cliente.email" o "envio.calle"; el formulario usa "email" y "calle". */
const campoDelFormulario = (campo: string) => campo.replace(/^(cliente|envio)\./, '');

export const pagoHttp: PagoRepositorio = {
  async validarCupon(codigo) {
    const limpio = codigo.trim();
    if (!limpio) return CUPON_VACIO;
    return aResultadoCupon(await http.get<unknown>(`/cupones/${encodeURIComponent(limpio)}`));
  },

  async procesarPago(solicitud) {
    const resultado = await comoResultado(
      async () => aOrden(await http.post<unknown>('/boletas', aSolicitudBoletaDto(solicitud))),
      '',
      campoDelFormulario,
    );
    if (!resultado.ok || !resultado.dato) return resultado;

    const orden = resultado.dato;
    return orden.estado === 'pagada'
      ? { ok: true, mensaje: `¡Compra realizada! Orden #${orden.numero}`, dato: orden }
      : { ok: false, mensaje: orden.motivoRechazo ?? 'No se pudo realizar el pago.', dato: orden };
  },
};
