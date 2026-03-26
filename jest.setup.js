import "@testing-library/jest-dom";

// ✅ 1. MOCK DE ANIMATE (Necesario para los componentes de Isabella/Sofía)
if (!Element.prototype.animate) {
  Element.prototype.animate = jest.fn();
}

// ✅ 2. LIMPIEZA DE CONSOLA (Tu configuración para evitar ruido en los tests)
const originalWarn = console.warn.bind(console);
const originalError = console.error.bind(console);

beforeAll(() => {
  console.warn = (msg, ...args) => {
    // Ignorar warnings de Material Tailwind que ensucian el reporte
    if (typeof msg === "string" && msg.includes("@material-tailwind")) return;
    originalWarn(msg, ...args);
  };
  
  console.error = (msg, ...args) => {
    // Ignorar el error común de "not wrapped in act" que no afecta el resultado
    if (typeof msg === "string" && msg.includes("not wrapped in act")) return;
    originalError(msg, ...args);
  };
});

afterAll(() => {
  console.warn = originalWarn;
  console.error = originalError;
});