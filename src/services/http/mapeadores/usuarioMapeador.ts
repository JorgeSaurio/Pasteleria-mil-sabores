import type { CambioUsuario, Rol, Sesion, Usuario } from '@/types';
import { objeto, texto, textoOpcional, traducir } from './lectores';

type RolApi = 'ADMINISTRADOR' | 'VENDEDOR' | 'CLIENTE';

const ROL_DESDE_API: Record<string, Rol> = {
  ADMINISTRADOR: 'Administrador',
  VENDEDOR: 'Vendedor',
  CLIENTE: 'Cliente',
};

const ROL_HACIA_API: Record<Rol, RolApi> = {
  Administrador: 'ADMINISTRADOR',
  Vendedor: 'VENDEDOR',
  Cliente: 'CLIENTE',
};

/** Forma en que viaja un usuario hacia la API (UsuarioRequestDTO). */
export interface UsuarioDto {
  run?: string;
  nombre?: string;
  apellidos?: string;
  email?: string;
  password?: string;
  fechaNacimiento: string | null;
  telefono: string | null;
  region?: string;
  comuna?: string;
  direccion?: string;
  rol?: RolApi;
}

export function aUsuario(valor: unknown): Usuario {
  const o = objeto(valor, 'usuario');
  const usuario: Usuario = {
    run: texto(o, 'run'),
    nombre: texto(o, 'nombre'),
    apellidos: texto(o, 'apellidos'),
    email: texto(o, 'email'),
    region: texto(o, 'region'),
    comuna: texto(o, 'comuna'),
    direccion: texto(o, 'direccion'),
    rol: traducir(o, 'rol', ROL_DESDE_API),
  };
  const fechaNacimiento = textoOpcional(o, 'fechaNacimiento');
  const telefono = textoOpcional(o, 'telefono');
  if (fechaNacimiento) usuario.fechaNacimiento = fechaNacimiento;
  if (telefono) usuario.telefono = telefono;
  return usuario;
}

/** Vacíos se envían como null y la contraseña vacía no se envía (el backend la mantiene). */
export function aUsuarioDto(datos: CambioUsuario & { run?: string }, incluirRol: boolean): UsuarioDto {
  return {
    run: datos.run,
    nombre: datos.nombre,
    apellidos: datos.apellidos,
    email: datos.email,
    password: datos.password || undefined,
    fechaNacimiento: datos.fechaNacimiento || null,
    telefono: datos.telefono || null,
    region: datos.region,
    comuna: datos.comuna,
    direccion: datos.direccion,
    rol: incluirRol && datos.rol ? ROL_HACIA_API[datos.rol] : undefined,
  };
}

export function aSesion(valor: unknown): Sesion {
  const o = objeto(valor, 'sesion');
  return {
    token: texto(o, 'accessToken'),
    expiraEn: textoOpcional(o, 'expiraEn'),
    usuario: aUsuario(o.usuario),
  };
}
