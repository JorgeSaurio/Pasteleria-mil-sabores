import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Algunas pruebas del cliente HTTP corren en entorno node (sin DOM); el resto, en jsdom.
const hayDom = typeof document !== 'undefined';

afterEach(() => {
  if (!hayDom) return;
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

// jsdom no tiene window.scrollTo.
if (hayDom) Object.defineProperty(window, 'scrollTo', { value: () => {}, writable: true });
