import { expect, test } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import type { Usuario } from '@/types';
import { renderConContextos } from '@/test/renderConProveedores';
import { AdminInicioPage } from './AdminInicioPage';

const vendedor: Usuario = {
  run: '222222222', nombre: 'Valentina', apellidos: 'Rojas', email: 'vendedor@duoc.cl',
  region: 'RM', comuna: 'Providencia', direccion: 'Av. 1', rol: 'Vendedor',
};

test('el Vendedor no ve el Dashboard: se le lleva a Órdenes', () => {
  renderConContextos(
    <Routes>
      <Route path="/admin" element={<AdminInicioPage />} />
      <Route path="/admin/ordenes" element={<p>Listado de órdenes</p>} />
    </Routes>,
    { ruta: '/admin', auth: { usuario: vendedor, estado: 'autenticado' } },
  );

  expect(screen.getByText('Listado de órdenes')).toBeInTheDocument();
});
