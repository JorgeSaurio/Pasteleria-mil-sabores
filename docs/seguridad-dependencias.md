# Revisión de dependencias con CVEs (frontend)

> Issue #24. Ejecutado con `npm audit` (Node 24, npm 11) sobre `package-lock.json`.
> Fecha: 2026-12-20.

## Resumen

Estado inicial: **15 vulnerabilidades** (1 crítica, 2 altas, 10 moderadas, 2 bajas).
Tras `npm audit fix` (solo cambios compatibles): **13** (0 crítica, 1 alta, 10 moderadas, 2 bajas).

Se corrigieron automáticamente (sin romper nada, 65/65 tests OK):

| Paquete | Antes | Después | Advisory |
|---|---|---|---|
| `cross-spawn` | 7.0.6 | 7.1.2 | Inyección de comandos en Windows (crítica) |
| `ws` | 8.22.2 | 8.23.4 | DoS por agotamiento de memoria (alta) |

## Pendientes (requieren cambio mayor o son de tooling)

| Paquete | Sev. | Notas | Decisión |
|---|---|---|---|
| `react-router` / `react-router-dom` | Alta | El arreglo es `react-router-dom@7` (breaking; la app usa APIs de v6). Advisories 2026: open-redirect en `<Link>`/`useNavigate`/`redirect()` (incluye bypass por backslash y tab) y **ReDoS (alta) en `matchPath`/`matchRoutes`**. Rango afectado `<7.18.3`. | **No se sube ahora.** La app no navega a URLs externas controladas por el usuario, no usa SSR y ya valida destinos con `rutaInternaSegura` (mitiga el open-redirect). El ReDoS requiere rutas/`matchPath` sobre entrada no confiable, no presente. Planificar migración a v7 con pruebas. |
| `vitest` / `@vitest/mocker` | Moderada | Path traversal / code injection en el mock de pruebas. Arreglo = `vitest@5` (breaking). | Solo afecta a **pruebas** (no a producción). Evaluar subida en el próximo salto de toolchain. |
| `eslint` / `@eslint/plugin-kit` / `typescript-eslint` / `minimatch` | Baja-Moderada | ReDoS en el linter / utilidades de desarrollo. | Solo **tooling de desarrollo**. Actualizar junto con la toolchain. |

## Conclusión

- Las vulnerabilidades **alcanzables en producción** (runtime del navegador) quedan cubiertas salvo
  `react-router`, cuyo riesgo real es bajo en este SPA pero debe migrarse a v7 de forma planificada.
- El resto son dependencias de **desarrollo/pruebas** (sin impacto en el bundle servido).
- Recomendación de proceso: ejecutar `npm audit --omit=dev` en CI y fallar con severidad `high`+; revisar
  `npm audit` completo de forma periódica.

## Backend

El backend se revisa con herramientas de Maven (no `npm`). Spring Boot/JJWT/H2 quedaron fuera de este
barrido por alcance; se sugiere ejecutar OWASP Dependency-Check o `mvn versions:display-dependency-updates`
en su propio pipeline.
