import type { CategoriaRepositorio } from '../contratos/CategoriaRepositorio';
import { http } from './clienteHttp';
import { lista } from './mapeadores/lectores';
import { aCategoria } from './mapeadores/productoMapeador';
import { comoResultado, nuloSi404 } from './resultado';

const RUTA = '/categorias';
const rutaDe = (id: string) => `${RUTA}/${encodeURIComponent(id)}`;

export const categoriaHttp: CategoriaRepositorio = {
  async listar() {
    return lista(await http.get<unknown>(RUTA), aCategoria, 'categorias');
  },

  obtenerPorId(id) {
    return nuloSi404(async () => aCategoria(await http.get<unknown>(rutaDe(id))));
  },

  crear(datos) {
    return comoResultado(
      async () => aCategoria(await http.post<unknown>(RUTA, { nombre: datos.nombre, imagen: datos.imagen ?? null })),
      'Categoría creada.',
    );
  },

  actualizar(datos) {
    return comoResultado(
      async () =>
        aCategoria(await http.put<unknown>(rutaDe(datos.id), { nombre: datos.nombre, imagen: datos.imagen ?? null })),
      'Categoría actualizada.',
    );
  },

  eliminar(id) {
    return comoResultado(async () => {
      await http.delete<void>(rutaDe(id));
      return null;
    }, 'Categoría eliminada.');
  },
};
