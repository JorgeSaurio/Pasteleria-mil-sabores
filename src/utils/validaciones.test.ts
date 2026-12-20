import { describe, test, expect } from 'vitest';
import { validarPassword, rutaInternaSegura } from './validaciones';

describe('validarPassword', () => {
  test('exige una contraseña presente', () => {
    expect(validarPassword('')).toBe('Ingresa una contraseña.');
  });

  test('rechaza menos de 12 caracteres', () => {
    expect(validarPassword('Abc123')).toMatch(/al menos 12 caracteres/);
  });

  test('rechaza más de 128 caracteres', () => {
    expect(validarPassword('A1' + 'x'.repeat(127))).toMatch(/máximo 128 caracteres/);
  });

  test('exige combinar letras y números', () => {
    expect(validarPassword('solamenteletras')).toMatch(/letras y números/);
    expect(validarPassword('123456789012')).toMatch(/letras y números/);
  });

  test('acepta una contraseña fuerte (>=12, letras y números)', () => {
    expect(validarPassword('ClaveSegura2026')).toBeNull();
  });
});

describe('rutaInternaSegura', () => {
  test('acepta rutas internas absolutas', () => {
    expect(rutaInternaSegura('/admin')).toBe('/admin');
    expect(rutaInternaSegura('/admin/ordenes/1')).toBe('/admin/ordenes/1');
  });

  test('rechaza destinos nulos o vac�os', () => {
    expect(rutaInternaSegura(null)).toBeNull();
    expect(rutaInternaSegura(undefined)).toBeNull();
    expect(rutaInternaSegura('')).toBeNull();
  });

  test('rechaza URLs externas y protocolo-relativas (open-redirect)', () => {
    expect(rutaInternaSegura('//evil.com')).toBeNull();
    expect(rutaInternaSegura('http://evil.com')).toBeNull();
    expect(rutaInternaSegura('https://evil.com/x')).toBeNull();
    expect(rutaInternaSegura('/\\evil.com')).toBeNull();
    expect(rutaInternaSegura('evil.com')).toBeNull();
  });
});
