import { expect, test } from 'vitest';
import { inicioParaRol, menuParaRol } from './menuAdmin';

test('el Vendedor solo ve Órdenes y Productos; el Administrador ve todo', () => {
  expect(menuParaRol('Vendedor').map((i) => i.titulo)).toEqual(['Órdenes', 'Productos']);
  expect(menuParaRol('Administrador').map((i) => i.titulo)).toContain('Usuarios');
  expect(menuParaRol('Cliente')).toEqual([]);
});

test('cada rol entra a su primera sección permitida', () => {
  expect(inicioParaRol('Administrador')).toBe('/admin');
  expect(inicioParaRol('Vendedor')).toBe('/admin/ordenes');
});
