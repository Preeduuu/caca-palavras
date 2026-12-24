/* O mínimo de navegador para testar a lógica no Node. Precisa ser o primeiro import do teste. */
const guardado = new Map();
const localStorage = {
  getItem: k => (guardado.has(k) ? guardado.get(k) : null),
  setItem: (k, v) => { guardado.set(k, String(v)); },
};
Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });
globalThis.matchMedia = () => ({ matches: false });
