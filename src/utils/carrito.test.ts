import { describe, expect, it } from 'vitest';
import { describirDescuento, elegirDescuento, tieneDescuentoPorEdad } from './carrito';

describe('descuento por edad (RF-02)', () => {
  const hoy = new Date(2026, 10, 29);

  it('aplica desde el día en que se cumplen 50 años', () => {
    expect(tieneDescuentoPorEdad('1976-11-29', hoy)).toBe(true);
    expect(tieneDescuentoPorEdad('1976-11-30', hoy)).toBe(false);
  });

  it('no aplica sin fecha o con un formato inválido', () => {
    expect(tieneDescuentoPorEdad(undefined, hoy)).toBe(false);
    expect(tieneDescuentoPorEdad('29/11/1960', hoy)).toBe(false);
  });

  it('no acumula descuentos: elige el mayor', () => {
    expect(elegirDescuento(0.1, true)).toEqual({ tipo: 'edad', porcentaje: 0.5 });
    expect(elegirDescuento(0.1, false)).toEqual({ tipo: 'cupon', porcentaje: 0.1 });
    expect(elegirDescuento(0, false)).toEqual({ tipo: null, porcentaje: 0 });
  });

  it('describe el descuento para mostrarlo al cliente', () => {
    expect(describirDescuento('edad')).toBe('por edad (50%)');
    expect(describirDescuento('cupon', 'FELICES50')).toBe('cupón FELICES50');
    expect(describirDescuento(null)).toBe('');
  });
});
