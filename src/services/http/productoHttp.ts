import type { FiltroListado } from '@/types';
import type { ProductoRepositorio } from '../contratos/ProductoRepositorio';
import { http } from './clienteHttp';
import { lista, pagina } from './mapeadores/lectores';
import { aProducto, aProductoDto } from './mapeadores/productoMapeador';
import { comoResultado, nuloSi404 } from './resultado';

const RUTA = '/productos';
const rutaDe = (id: string) => `${RUTA}/${encodeURIComponent(id)}`;

export const productoHttp: ProductoRepositorio = {
  async listar(filtro: FiltroListado = {}) {
    const respuesta = await http.get<unknown>(RUTA, {
      parametros: {
        busqueda: filtro.busqueda,
        categoriaId: filtro.categoriaId,
        soloDisponibles: filtro.soloDisponibles,
        pagina: filtro.pagina,
        tamanoPagina: filtro.tamanoPagina,
      },
    });
    return pagina(respuesta, aProducto, 'productos');
  },

  obtenerPorId(id) {
    return nuloSi404(async () => aProducto(await http.get<unknown>(rutaDe(id))));
  },

  async obtenerPorIds(ids) {
    if (ids.length === 0) return [];
    return lista(await http.get<unknown>(`${RUTA}/por-ids`, { parametros: { ids: ids.join(',') } }), aProducto, 'productos');
  },

  crear(datos) {
    return comoResultado(
      async () => aProducto(await http.post<unknown>(RUTA, aProductoDto(datos))),
      '¡Producto agregado exitosamente al inventario!',
    );
  },

  actualizar(datos) {
    return comoResultado(
      async () => aProducto(await http.put<unknown>(rutaDe(datos.id), aProductoDto(datos))),
      '¡Producto actualizado con éxito!',
    );
  },

  eliminar(id) {
    return comoResultado(async () => {
      await http.delete<void>(rutaDe(id));
      return null;
    }, 'Producto eliminado.');
  },

  async listarOfertas() {
    return lista(await http.get<unknown>(`${RUTA}/ofertas`), aProducto, 'ofertas');
  },

  async listarCriticos() {
    return lista(await http.get<unknown>(`${RUTA}/criticos`), aProducto, 'criticos');
  },
};
