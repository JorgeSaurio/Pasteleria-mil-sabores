import { Navigate } from 'react-router-dom';
import { inicioParaRol } from '@/config/menuAdmin';
import { useAuth } from '@/hooks/useAuth';
import { DashboardPage } from './DashboardPage';

/** /admin: el Administrador ve el Dashboard; el Vendedor es llevado a su primera sección permitida. */
export function AdminInicioPage() {
  const { usuario } = useAuth();
  if (!usuario) return null;
  if (usuario.rol === 'Administrador') return <DashboardPage />;
  return <Navigate to={inicioParaRol(usuario.rol)} replace />;
}
