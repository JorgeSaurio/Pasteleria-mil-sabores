import type { RouteObject } from 'react-router-dom';
import { RutaProtegida } from '@/components/layout/RutaProtegida';
import { AdminInicioPage } from '@/pages/admin/AdminInicioPage';
import { CategoriasAdminPage } from '@/pages/admin/CategoriasAdminPage';
import { DetalleOrdenPage } from '@/pages/admin/DetalleOrdenPage';
import { HistorialComprasPage } from '@/pages/admin/HistorialComprasPage';
import { OrdenesPage } from '@/pages/admin/OrdenesPage';
import { PerfilPage } from '@/pages/admin/PerfilPage';
import { ProductoDetalleAdminPage } from '@/pages/admin/ProductoDetalleAdminPage';
import { ProductoFormPage } from '@/pages/admin/ProductoFormPage';
import { ProductosAdminPage } from '@/pages/admin/ProductosAdminPage';
import { ProductosCriticosPage } from '@/pages/admin/ProductosCriticosPage';
import { ReportesPage } from '@/pages/admin/ReportesPage';
import { UsuarioFormPage } from '@/pages/admin/UsuarioFormPage';
import { UsuariosAdminPage } from '@/pages/admin/UsuariosAdminPage';

// Todo /admin ya exige Administrador o Vendedor (ver AppRouter). Aquí se separa lo exclusivo del Administrador.
export const rutasAdmin: RouteObject[] = [
  { index: true, element: <AdminInicioPage /> },
  { path: 'ordenes', element: <OrdenesPage /> },
  { path: 'ordenes/:id', element: <DetalleOrdenPage /> },
  { path: 'productos', element: <ProductosAdminPage /> },
  { path: 'productos/:id', element: <ProductoDetalleAdminPage /> },
  {
    element: <RutaProtegida rolesPermitidos={['Administrador']} />,
    children: [
      { path: 'productos/nuevo', element: <ProductoFormPage /> },
      { path: 'productos/criticos', element: <ProductosCriticosPage /> },
      { path: 'productos/:id/editar', element: <ProductoFormPage /> },
      { path: 'categorias', element: <CategoriasAdminPage /> },
      { path: 'usuarios', element: <UsuariosAdminPage /> },
      { path: 'usuarios/nuevo', element: <UsuarioFormPage /> },
      { path: 'usuarios/:run/editar', element: <UsuarioFormPage /> },
      { path: 'usuarios/:run/compras', element: <HistorialComprasPage /> },
      { path: 'reportes', element: <ReportesPage /> },
      { path: 'perfil', element: <PerfilPage /> },
    ],
  },
];
