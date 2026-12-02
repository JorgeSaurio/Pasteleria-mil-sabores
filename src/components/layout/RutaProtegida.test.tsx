import { test, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { renderConContextos } from '@/test/renderConProveedores';
import { RutaProtegida } from './RutaProtegida';

test('debería redirigir a /login cuando no hay sesión iniciada', () => {
  const rutas = (
    <Routes>
      <Route
        path="/admin"
        element={
          <RutaProtegida rolesPermitidos={['Administrador']}>
            <p>Contenido privado</p>
          </RutaProtegida>
        }
      />
      <Route path="/login" element={<p>Pantalla de login</p>} />
    </Routes>
  );

  renderConContextos(rutas, { ruta: '/admin', auth: { estado: 'anonimo', usuario: null } });

  expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
  expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument();
});

test('debería negar el acceso a un rol sin permiso y ofrecer volver a la tienda', () => {
  renderConContextos(
    <RutaProtegida rolesPermitidos={['Administrador', 'Vendedor']}>
      <p>Contenido privado</p>
    </RutaProtegida>,
    {
      ruta: '/admin',
      auth: {
        estado: 'autenticado',
        usuario: { run: '1', nombre: 'Pedro', apellidos: 'G', email: 'c@gmail.com', region: 'RM', comuna: 'Stgo', direccion: 'x', rol: 'Cliente' },
        tieneRol: () => false,
      },
    },
  );

  expect(screen.getByRole('heading', { name: 'Acceso denegado' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Volver a la tienda' })).toHaveAttribute('href', '/');
  expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument();
});
