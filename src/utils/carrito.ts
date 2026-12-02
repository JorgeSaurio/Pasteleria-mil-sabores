import type { LineaCarrito, Producto, TipoDescuento } from '@/types';

export const EDAD_DESCUENTO = 50;
export const PORCENTAJE_DESCUENTO_EDAD = 0.5;

export function estaEnOferta(producto: Producto): boolean {
  return (
    typeof producto.precioOferta === 'number' &&
    producto.precioOferta > 0 &&
    producto.precioOferta < producto.precio
  );
}

export function precioVigente(producto: Producto): number {
  return estaEnOferta(producto) ? (producto.precioOferta as number) : producto.precio;
}

export function tieneStock(producto: Producto, cantidad = 1): boolean {
  return Number.isFinite(cantidad) && producto.stock >= cantidad;
}

export function esStockCritico(producto: Producto): boolean {
  return producto.stock <= producto.stockCritico;
}

export function calcularSubtotal(lineas: Pick<LineaCarrito, 'subtotal'>[]): number {
  return lineas.reduce((acumulado, linea) => acumulado + linea.subtotal, 0);
}

export function calcularDescuento(subtotal: number, porcentaje: number): number {
  if (porcentaje <= 0) return 0;
  return Math.round(subtotal * porcentaje);
}

export function calcularTotal(subtotal: number, descuento: number): number {
  return Math.max(0, subtotal - descuento);
}

/** RF-02: 50 años o más. La fecha llega como AAAA-MM-DD. */
export function tieneDescuentoPorEdad(fechaNacimiento: string | undefined, hoy = new Date()): boolean {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaNacimiento ?? '');
  if (!partes) return false;
  const [anio, mes, dia] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
  const yaCumplio = hoy.getMonth() + 1 > mes || (hoy.getMonth() + 1 === mes && hoy.getDate() >= dia);
  const edad = hoy.getFullYear() - anio - (yaCumplio ? 0 : 1);
  return edad >= EDAD_DESCUENTO;
}

export interface DescuentoElegido {
  tipo: TipoDescuento | null;
  porcentaje: number;
}

/** Los descuentos no se acumulan: se aplica el mayor (misma regla que ReglasDescuento.java). */
export function elegirDescuento(porcentajeCupon: number, mayor50: boolean): DescuentoElegido {
  const porcentajeEdad = mayor50 ? PORCENTAJE_DESCUENTO_EDAD : 0;
  if (porcentajeCupon <= 0 && porcentajeEdad <= 0) return { tipo: null, porcentaje: 0 };
  return porcentajeEdad >= porcentajeCupon
    ? { tipo: 'edad', porcentaje: porcentajeEdad }
    : { tipo: 'cupon', porcentaje: porcentajeCupon };
}

export function describirDescuento(tipo: TipoDescuento | null | undefined, cupon?: string): string {
  if (tipo === 'edad') return `por edad (${PORCENTAJE_DESCUENTO_EDAD * 100}%)`;
  if (tipo === 'cupon' || cupon) return cupon ? `cupón ${cupon}` : 'cupón';
  return '';
}
