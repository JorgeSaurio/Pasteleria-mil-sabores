import type { Categoria, Producto } from '@/types';
import { numero, numeroOpcional, objeto, texto, textoOpcional, urlImagenSegura } from './lectores';

/** Forma en que viaja un producto en la API (ProductoRequestDTO / ProductoResponseDTO). */
export interface ProductoDto {
  id: string;
  nombre: string;
  categoriaId: string;
  precio: number;
  precioOferta: number | null;
  imagen: string;
  descripcion: string;
  stock: number;
  stockCritico: number;
}

export function aProducto(valor: unknown): Producto {
  const o = objeto(valor, 'producto');
  const producto: Producto = {
    id: texto(o, 'id'),
    nombre: texto(o, 'nombre'),
    categoriaId: texto(o, 'categoriaId'),
    precio: numero(o, 'precio'),
    imagen: urlImagenSegura(textoOpcional(o, 'imagen')),
    descripcion: textoOpcional(o, 'descripcion') ?? '',
    stock: numero(o, 'stock'),
    stockCritico: numero(o, 'stockCritico'),
  };
  const oferta = numeroOpcional(o, 'precioOferta');
  if (oferta !== undefined) producto.precioOferta = oferta;
  return producto;
}

export function aProductoDto(p: Producto): ProductoDto {
  return {
    id: p.id,
    nombre: p.nombre,
    categoriaId: p.categoriaId,
    precio: p.precio,
    precioOferta: p.precioOferta ?? null,
    imagen: p.imagen,
    descripcion: p.descripcion,
    stock: p.stock,
    stockCritico: p.stockCritico,
  };
}

export function aCategoria(valor: unknown): Categoria {
  const o = objeto(valor, 'categoria');
  const categoria: Categoria = { id: texto(o, 'id'), nombre: texto(o, 'nombre') };
  const imagen = urlImagenSegura(textoOpcional(o, 'imagen'));
  if (imagen) categoria.imagen = imagen;
  return categoria;
}
