import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// El front llama siempre a /api/v1 (mismo origen). El proxy reparte cada ruta a su microservicio,
// así la cookie de renovación es de primera parte y no hace falta exponer dos URLs al navegador.
const USUARIOS = process.env.VITE_PROXY_USUARIOS ?? 'http://localhost:8082';
const PRODUCTOS = process.env.VITE_PROXY_PRODUCTOS ?? 'http://localhost:8081';

const proxy = {
  '/api/v1/auth': { target: USUARIOS, changeOrigin: true },
  '/api/v1/usuarios': { target: USUARIOS, changeOrigin: true },
  '/api/v1': { target: PRODUCTOS, changeOrigin: true },
};

const IMAGENES = 'https://objectstorage.sa-santiago-1.oraclecloud.com';

// Cabeceras de seguridad. Se aplican en desarrollo (server), en la versión compilada (preview) y deben
// configurarse igual en el servidor de producción (ver deploy/nginx.conf y deploy/netlify/_headers).
const cabecerasSeguridad = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    'font-src https://fonts.gstatic.com',
    `img-src 'self' ${IMAGENES} data:`,
    "connect-src 'self'",
    'frame-src https://www.youtube.com https://www.youtube-nocookie.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
};

// CSP SOLO para desarrollo. Vite inyecta un <script> inline (preamble de React Refresh) y sirve el CSS
// como <style> inline; una CSP con script-src/style-src 'self' los bloquea y deja la app en pantalla
// blanca ("@vitejs/plugin-react can't detect preamble"). Además el HMR usa un WebSocket (ws:).
// frame-ancestors / X-Frame-Options se quitan SOLO en dev para que la página pueda verse embebida
// (p. ej. el "Simple Browser" de VS Code o cualquier iframe de desarrollo); preview/producción siguen estrictos.
const cspDesarrollo = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  `img-src 'self' ${IMAGENES} data:`,
  "connect-src 'self' ws: wss:",
  'frame-src https://www.youtube.com https://www.youtube-nocookie.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

// En dev no se envía X-Frame-Options (permite previsualizar en iframes) ni frame-ancestors 'none'.
const cabecerasDev = {
  ...cabecerasSeguridad,
  'Content-Security-Policy': cspDesarrollo,
};
delete (cabecerasDev as Record<string, string>)['X-Frame-Options'];
const cabecerasProd = cabecerasSeguridad;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: { proxy, headers: cabecerasDev },
  preview: { proxy, headers: cabecerasProd },
  build: { sourcemap: false },
  // Las pruebas usan siempre datos locales (sin backend).
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
    env: { VITE_MODO_DATOS: 'local', VITE_LATENCIA_MS: '0', VITE_API_URL: '' },
  },
});
