import type { AuthRepositorio } from '../contratos/AuthRepositorio';
import { guardarToken } from '../sesionAlmacen';
import { http, renovarSesion } from './clienteHttp';
import { aSesion } from './mapeadores/usuarioMapeador';
import { comoResultado } from './resultado';

export const authHttp: AuthRepositorio = {
  async iniciarSesion(credenciales) {
    const resultado = await comoResultado(
      async () => aSesion(await http.post<unknown>('/auth/login', credenciales, { reintentarConRenovacion: false })),
      'Sesión iniciada.',
    );
    if (resultado.ok && resultado.dato) {
      guardarToken(resultado.dato.token);
      return { ...resultado, mensaje: `¡Bienvenido/a, ${resultado.dato.usuario.nombre}!` };
    }
    return resultado;
  },

  async cerrarSesion() {
    // Aunque el servidor no responda, la sesión local se cierra igual.
    await http.post<void>('/auth/logout', undefined, { reintentarConRenovacion: false }).catch(() => undefined);
    guardarToken(null);
  },

  /** Al cargar la app: si existe la cookie de renovación, se recupera la sesión (persistencia tras recarga). */
  async obtenerSesion() {
    const datos = await renovarSesion();
    return datos ? aSesion(datos) : null;
  },
};
