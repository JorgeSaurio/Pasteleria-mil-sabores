# Carpeta `legacy/` — referencia histórica, NO mantenida

Este directorio contiene el **sitio HTML original** (antes de la migración a React + Vite en `src/`).
Se conserva únicamente como **referencia visual/funcional**.

- **Estado:** obsoleto y sin mantenimiento. No forma parte del flujo de la aplicación actual.
- **No se compila ni se importa:** nada en `src/`, `vite.config.ts` ni en el build lo referencia.
- **Sin soporte ni correcciones de seguridad:** no aplicar buenas prácticas de seguridad o validación a este código;
  la fuente de verdad es `src/`.
- **Lint:** excluido en `eslint.config.js`.

> No debe desplegarse ni servirse en producción. Si se confirma que no se necesita, puede eliminarse del repositorio
> (el historial de Git conserva la versión anterior).
