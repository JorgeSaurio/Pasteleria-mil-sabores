import { entorno } from '@/config/entorno';
import type { AuthRepositorio } from './contratos/AuthRepositorio';
import type { CarritoRepositorio } from './contratos/CarritoRepositorio';
import type { CategoriaRepositorio } from './contratos/CategoriaRepositorio';
import type { ContactoRepositorio } from './contratos/ContactoRepositorio';
import type { OrdenRepositorio } from './contratos/OrdenRepositorio';
import type { PagoRepositorio } from './contratos/PagoRepositorio';
import type { ProductoRepositorio } from './contratos/ProductoRepositorio';
import type { UsuarioRepositorio } from './contratos/UsuarioRepositorio';
import { authHttp } from './http/authHttp';
import { categoriaHttp } from './http/categoriaHttp';
import { ordenHttp } from './http/ordenHttp';
import { pagoHttp } from './http/pagoHttp';
import { productoHttp } from './http/productoHttp';
import { usuarioHttp } from './http/usuarioHttp';
import { authLocal } from './local/authLocal';
import { carritoLocal } from './local/carritoLocal';
import { categoriaLocal } from './local/categoriaLocal';
import { contactoLocal } from './local/contactoLocal';
import { ordenLocal } from './local/ordenLocal';
import { pagoLocal } from './local/pagoLocal';
import { productoLocal } from './local/productoLocal';
import { usuarioLocal } from './local/usuarioLocal';

const usarBackend = entorno.modoDatos === 'http';

// Único punto donde se decide de dónde salen los datos. Los componentes no saben si hay backend.
export const productoRepositorio: ProductoRepositorio = usarBackend ? productoHttp : productoLocal;
export const categoriaRepositorio: CategoriaRepositorio = usarBackend ? categoriaHttp : categoriaLocal;
export const usuarioRepositorio: UsuarioRepositorio = usarBackend ? usuarioHttp : usuarioLocal;
export const authRepositorio: AuthRepositorio = usarBackend ? authHttp : authLocal;
export const ordenRepositorio: OrdenRepositorio = usarBackend ? ordenHttp : ordenLocal;
export const pagoRepositorio: PagoRepositorio = usarBackend ? pagoHttp : pagoLocal;

// El carrito es estado del navegador y los mensajes de contacto no forman parte del modelo de datos del backend.
export const carritoRepositorio: CarritoRepositorio = carritoLocal;
export const contactoRepositorio: ContactoRepositorio = contactoLocal;

export { ErrorApi, mensajeDeError } from './http/errores';
export { EVENTO_SESION_EXPIRADA } from './sesionAlmacen';
