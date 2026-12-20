export type Validador = (valor: string) => string | null;

export const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com'];

const REGEX_EMAIL_PERMITIDO = /^[a-zA-Z0-9._%+-]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/;
const REGEX_EMAIL_FORMATO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEFONO = /^(\+56)?9[0-9]{8}$/;

export function limpiarRun(valor: string): string {
  return (valor ?? '').replace(/[.\-\s]/g, '').toUpperCase();
}

export function calcularDv(cuerpo: string): string {
  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resultado = 11 - (suma % 11);
  if (resultado === 11) return '0';
  if (resultado === 10) return 'K';
  return String(resultado);
}

export function validarRun(valor: string): string | null {
  const run = limpiarRun(valor);
  if (run.length === 0) return 'El RUN es obligatorio.';
  if (run.length < 7) return 'El RUN debe tener mínimo 7 caracteres.';
  if (run.length > 9) return 'El RUN debe tener máximo 9 caracteres.';
  if (!/^\d{6,8}[0-9K]$/.test(run)) return 'Formato inválido. Ejemplo: 12345678K';
  if (calcularDv(run.slice(0, -1)) !== run.slice(-1)) return 'El RUN no es válido, por favor revísalo.';
  return null;
}

export function requerido(nombreCampo: string, maximo?: number): Validador {
  return (valor) => {
    const limpio = (valor ?? '').trim();
    if (!limpio) return `${nombreCampo} es obligatorio.`;
    if (maximo && limpio.length > maximo) return `${nombreCampo} no debe superar los ${maximo} caracteres.`;
    return null;
  };
}

export const validarNombre = requerido('El nombre', 50);
export const validarApellidos = requerido('Los apellidos', 100);
export const validarDireccion = requerido('La dirección', 300);

export function validarEmail(valor: string): string | null {
  const email = (valor ?? '').trim();
  if (!email) return 'El correo es obligatorio.';
  if (email.length > 100) return 'El correo no debe superar los 100 caracteres.';
  if (!REGEX_EMAIL_PERMITIDO.test(email)) {
    return `Solo se permiten correos @${DOMINIOS_PERMITIDOS.join(', @')}.`;
  }
  return null;
}

export function validarEmailFormato(valor: string): string | null {
  const email = (valor ?? '').trim();
  if (!email) return 'El correo es obligatorio.';
  if (!REGEX_EMAIL_FORMATO.test(email)) return 'Ingresa un correo válido.';
  return null;
}

export function validarPassword(valor: string): string | null {
  if (!valor) return 'Ingresa una contraseña.';
  if (valor.length < 12) return 'La contraseña debe tener al menos 12 caracteres.';
  if (valor.length > 128) return 'La contraseña debe tener como máximo 128 caracteres.';
  if (!/[A-Za-z]/.test(valor) || !/[0-9]/.test(valor)) {
    return 'La contraseña debe combinar letras y números.';
  }
  return null;
}

export function validarTelefono(valor: string): string | null {
  const telefono = (valor ?? '').trim();
  if (!telefono) return null;
  return REGEX_TELEFONO.test(telefono) ? null : 'Formato válido: +56912345678';
}

export function validarSeleccion(mensaje: string): Validador {
  return (valor) => ((valor ?? '').trim() ? null : mensaje);
}

export function validarConfirmacion(valor: string, original: string, mensaje: string): string | null {
  if (!valor) return 'Este campo es obligatorio.';
  return valor === original ? null : mensaje;
}

export function validarEntero(nombreCampo: string, minimo: number, opcional = false): Validador {
  return (valor) => {
    const limpio = (valor ?? '').trim();
    if (!limpio) return opcional ? null : `${nombreCampo} es obligatorio.`;
    const numero = Number(limpio);
    if (!Number.isInteger(numero)) return `${nombreCampo} debe ser un número entero.`;
    if (numero < minimo) return `${nombreCampo} debe ser mayor o igual a ${minimo}.`;
    return null;
  };
}

/**
 * Devuelve una ruta interna segura para redirigir tras el login, o null si no lo es.
 * Evita open-redirect: solo acepta rutas absolutas del propio sitio ("/algo") y rechaza
 * esquemas/protocolo-relativas ("//evil.com", "http://...", "/\\evil.com").
 */
export function rutaInternaSegura(destino: string | null | undefined): string | null {
  if (!destino) return null;
  const valor = destino.trim();
  if (!valor.startsWith('/')) return null;
  if (valor.startsWith('//') || valor.startsWith('/\\')) return null;
  return valor;
}
