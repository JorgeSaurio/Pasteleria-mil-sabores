import type { FiltroOrdenes } from '@/types';
import type { OrdenRepositorio } from '../contratos/OrdenRepositorio';
import { http } from './clienteHttp';
import { pagina } from './mapeadores/lectores';
import { aOrden } from './mapeadores/ordenMapeador';
import { nuloSi404 } from './resultado';

const RUTA = '/boletas';

export const ordenHttp: OrdenRepositorio = {
  async listar(filtro: FiltroOrdenes = {}) {
    const respuesta = await http.get<unknown>(RUTA, {
      parametros: {
        estado: filtro.estado,
        run: filtro.runCliente,
        pagina: filtro.pagina,
        tamanoPagina: filtro.tamanoPagina,
      },
    });
    return pagina(respuesta, aOrden, 'boletas');
  },

  obtenerPorId(id) {
    return nuloSi404(async () => aOrden(await http.get<unknown>(`${RUTA}/${encodeURIComponent(id)}`)));
  },

  async listarPorRun(run) {
    return (await ordenHttp.listar({ runCliente: run })).items;
  },
};
