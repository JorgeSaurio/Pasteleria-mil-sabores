import { Link, useParams } from 'react-router-dom';
import { EncabezadoAdmin } from '@/components/admin/EncabezadoAdmin';
import { Alerta } from '@/components/shared/Alerta';
import { Cargando } from '@/components/shared/Cargando';
import { ImagenConRespaldo } from '@/components/shared/ImagenConRespaldo';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/hooks/useAuth';
import { categoriaRepositorio, productoRepositorio } from '@/services';
import { esStockCritico, estaEnOferta } from '@/utils/carrito';
import { formatearMoneda } from '@/utils/formato';

/** Detalle de solo lectura: es lo que puede ver el Vendedor. El Administrador además ve "Editar". */
export function ProductoDetalleAdminPage() {
  const { id = '' } = useParams();
  const { tieneRol } = useAuth();
  const { datos, cargando, error } = useAsync(
    () => Promise.all([productoRepositorio.obtenerPorId(id), categoriaRepositorio.listar()]),
    [id],
  );

  const acciones = (
    <>
      {tieneRol('Administrador') && (
        <Link to={`/admin/productos/${encodeURIComponent(id)}/editar`} className="btn btn-dark">
          Editar
        </Link>
      )}
      <Link to="/admin/productos" className="btn btn-outline-secondary">
        &larr; Volver
      </Link>
    </>
  );

  if (cargando) return <Cargando />;
  if (error) return <Alerta mensaje={error} />;

  const [producto, categorias] = datos ?? [null, []];
  if (!producto) {
    return (
      <>
        <EncabezadoAdmin titulo="Detalle de producto" acciones={acciones} />
        <Alerta mensaje={`El producto ${id} no existe en el inventario.`} variante="warning" />
      </>
    );
  }

  const categoria = categorias.find((c) => c.id === producto.categoriaId)?.nombre ?? 'Sin categoría';

  return (
    <>
      <EncabezadoAdmin titulo={producto.nombre} subtitulo={`Código ${producto.id}`} acciones={acciones} />
      <div className="card border-0 shadow-sm bg-white p-4">
        <div className="row g-4">
          <div className="col-md-4">
            <ImagenConRespaldo src={producto.imagen} alt={producto.nombre} className="img-fluid rounded border" />
          </div>
          <div className="col-md-8">
            <dl className="row mb-0">
              <dt className="col-sm-4">Categoría</dt>
              <dd className="col-sm-8">{categoria}</dd>
              <dt className="col-sm-4">Precio</dt>
              <dd className="col-sm-8">{formatearMoneda(producto.precio)}</dd>
              {estaEnOferta(producto) && (
                <>
                  <dt className="col-sm-4">Precio oferta</dt>
                  <dd className="col-sm-8 text-danger fw-semibold">{formatearMoneda(producto.precioOferta ?? 0)}</dd>
                </>
              )}
              <dt className="col-sm-4">Stock</dt>
              <dd className="col-sm-8">
                <span className={`badge ${esStockCritico(producto) ? 'badge-stock-critico' : 'badge-stock-ok'}`}>
                  {producto.stock} un.
                </span>
              </dd>
              <dt className="col-sm-4">Stock crítico</dt>
              <dd className="col-sm-8">{producto.stockCritico} un.</dd>
              <dt className="col-sm-4">Descripción</dt>
              <dd className="col-sm-8">{producto.descripcion || '—'}</dd>
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}
