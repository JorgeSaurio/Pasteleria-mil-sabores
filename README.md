# Pastelería Mil Sabores

Tienda web de la pastelería en **React 18 + TypeScript + Vite**, integrada por API REST con el backend
Spring Boot (repositorio `pasteleria-backend`: microservicios `productos` y `usuarios`).

Tiene dos modos de datos, elegidos con `VITE_MODO_DATOS`:

- `http` (entrega 3): todo pasa por la API REST con autenticación JWT.
- `local`: simulación en `localStorage`, sin backend (la usan las pruebas unitarias).

## Requisitos

- **Node.js 18.18 o superior** (recomendado: Node 20 LTS, ver `.nvmrc`).
- npm (incluido con Node).

Verificar versiones:

```bash
node -v
npm -v
```

## Puesta en marcha

1. Levantar el backend (ver README de `pasteleria-backend`): `usuarios` en 8082 y `productos` en 8081.
2. En este proyecto:

```bash
cp .env.example .env   # VITE_MODO_DATOS=http y VITE_API_URL=/api/v1
npm ci                 # instala exactamente las versiones de package-lock.json
npm run dev            # http://localhost:5173
```

Sin archivo `.env` la app arranca en modo `local` (sin backend).

## Integración con el backend

```
React (componentes) → hooks / contextos → services/index.ts → repositorios *Http → clienteHttp (fetch)
      → proxy de Vite (/api/v1) → /api/v1/auth y /api/v1/usuarios → usuarios:8082
                                → resto de /api/v1             → productos:8081
```

- Los componentes dependen de **contratos** (`services/contratos`). `services/index.ts` entrega la implementación
  HTTP o la local según el modo, así que ningún componente cambió para conectarse al backend.
- `services/http/mapeadores` valida cada respuesta (los datos del servidor se tratan como `unknown`) y traduce
  los formatos (`ADMINISTRADOR` → `Administrador`, `PAGADA` → `pagada`). Las imágenes solo se aceptan con `https://`.
- El proxy de Vite (`vite.config.ts`, también activo en `npm run preview`) hace que el navegador vea un único
  origen: la cookie de renovación es de primera parte y no se exponen dos URLs.

## Sesión y seguridad en el front

- **Login**: el backend devuelve el JWT (15 min) en el cuerpo y deja el token de renovación en una cookie
  `HttpOnly` que JavaScript no puede leer.
- **El JWT vive solo en memoria** (`services/sesionAlmacen.ts`), nunca en `localStorage`.
- **Recarga de página**: `AuthContext` llama a `POST /auth/refresh`; si la cookie es válida, la sesión se
  recupera sin volver a pedir la contraseña.
- **Token vencido**: `clienteHttp` recibe 401, renueva una sola vez (aunque fallen varias peticiones a la vez)
  y reintenta. Si no se puede renovar, emite `mil-sabores:sesion-expirada` y la app cierra la sesión.
- **Restricción por rol**: `RutaProtegida` protege `/admin` (Administrador y Vendedor) y las secciones exclusivas
  del Administrador; `config/menuAdmin.ts` arma el menú por rol. El Vendedor solo ve Órdenes y Productos en
  modo lectura. Esto es ayuda visual: la autorización real la aplica el backend con el JWT.
- Cabeceras de seguridad (CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`) configuradas en `vite.config.ts`
  para desarrollo (`server.headers`) y `npm run preview`. Para producción hay plantillas equivalentes en
  `deploy/nginx.conf` y `deploy/netlify/_headers` (deben configurarse en el servidor real).

## Scripts

| Comando              | Qué hace                                                  |
|----------------------|-----------------------------------------------------------|
| `npm run dev`        | Servidor de desarrollo con recarga en caliente.           |
| `npm test`           | Ejecuta las pruebas unitarias una vez (Vitest).           |
| `npm run test:watch` | Pruebas en modo observación (se re-ejecutan al guardar).  |
| `npm run build`      | Verifica tipos (`tsc`) y genera la versión de producción. |
| `npm run preview`    | Sirve la versión de producción generada en `dist/`.       |
| `npm run lint`       | Revisa el código con ESLint.                              |

## Pruebas unitarias

- Herramientas: **Vitest + React Testing Library + jsdom**.
- Una prueba por componente (41 archivos), en un archivo hermano:
  `src/components/shared/Boton.tsx` → `src/components/shared/Boton.test.tsx`.
- Integración con la API (6 archivos más): `clienteHttp` y `pagoHttp` con **MSW** (servidor simulado:
  renovación del token, 401, errores por campo, sin conexión), mapeadores (respuestas malformadas, roles,
  URLs inseguras), menú por rol, redirección del Vendedor y reglas de descuento. Total: 65 pruebas.
- Cada prueba sigue el patrón **Arrange / Act / Assert**.
- Utilidades compartidas en `src/test/` (configuración y helpers para router y contextos).

```bash
npm test
```

## Cuentas de prueba

| Rol           | Correo                | Contraseña |
|---------------|-----------------------|------------|
| Administrador | jorgesoto@gmail.com   | admin1     |
| Vendedor      | vendedor@duoc.cl      | vende1     |
| Cliente       | cliente@gmail.com     | cliente1   |
| Cliente 50+   | rosa@gmail.com        | rosa50     |

Cupón de descuento de prueba: `FELICES50` (10 %). Clientes de 50 años o más: 50 % (RF-02). No se acumulan.

En modo `local` los datos se guardan en el `localStorage`; para volver al estado inicial,
borrar los datos del sitio desde las herramientas del navegador.

## Estructura

```
src/
├── components/   componentes reutilizables (+ sus pruebas *.test.tsx)
├── pages/        páginas de la tienda y del panel admin
├── routes/       definición de rutas
├── context/      estado global (sesión, carrito, notificaciones)
├── hooks/        hooks personalizados
├── services/     contratos + repositorios local y HTTP (http/: cliente, mapeadores)
├── utils/        funciones puras (formato, validaciones, carrito)
├── data/         datos semilla
├── types/        tipos de TypeScript
└── test/         configuración de pruebas
legacy/           sitio HTML original (referencia histórica, no mantenido — ver legacy/README.md)
```

## Problemas frecuentes

- **`npm ci` falla con `EPERM`** (Windows): cerrar `npm run dev` u otro proceso que use la
  carpeta del proyecto y volver a ejecutar.
- **Aviso `EBADENGINE`** o errores extraños al instalar: actualizar Node a 18.18+ (ideal 20).
- **"No se pudo conectar con el servidor"**: el backend no está levantado o el `.env` apunta mal
  (`VITE_API_URL=/api/v1`). Reiniciar `npm run dev` después de cambiar el `.env`.
- **La sesión no se mantiene al recargar**: abrir la app por `http://localhost:5173` (no por la IP) para que la
  cookie de renovación sea del mismo sitio.
