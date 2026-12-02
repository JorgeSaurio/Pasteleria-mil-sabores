import type { FiltroListado } from '@/types';
import type { UsuarioRepositorio } from '../contratos/UsuarioRepositorio';
import { http } from './clienteHttp';
import { pagina } from './mapeadores/lectores';
import { aUsuario, aUsuarioDto } from './mapeadores/usuarioMapeador';
import { comoResultado, nuloSi404 } from './resultado';

const RUTA = '/usuarios';
const rutaDe = (run: string) => `${RUTA}/${encodeURIComponent(run)}`;

export const usuarioHttp: UsuarioRepositorio = {
  async listar(filtro: FiltroListado = {}) {
    const respuesta = await http.get<unknown>(RUTA, {
      parametros: { busqueda: filtro.busqueda, pagina: filtro.pagina, tamanoPagina: filtro.tamanoPagina },
    });
    return pagina(respuesta, aUsuario, 'usuarios');
  },

  obtenerPorRun(run) {
    return nuloSi404(async () => aUsuario(await http.get<unknown>(rutaDe(run))));
  },

  crear(datos) {
    return comoResultado(async () => aUsuario(await http.post<unknown>(RUTA, aUsuarioDto(datos, true))), 'Usuario creado.');
  },

  registrar(datos) {
    return comoResultado(
      async () => aUsuario(await http.post<unknown>(`${RUTA}/registro`, aUsuarioDto(datos, false))),
      '¡Registro exitoso!',
    );
  },

  actualizar(run, cambios) {
    return comoResultado(
      async () => aUsuario(await http.put<unknown>(rutaDe(run), aUsuarioDto(cambios, true))),
      '¡Datos actualizados!',
    );
  },

  actualizarPerfil(_run, cambios) {
    return comoResultado(
      async () => aUsuario(await http.put<unknown>(`${RUTA}/me`, aUsuarioDto(cambios, false))),
      '¡Datos actualizados!',
    );
  },

  eliminar(run) {
    return comoResultado(async () => {
      await http.delete<void>(rutaDe(run));
      return null;
    }, 'Usuario eliminado.');
  },
};
