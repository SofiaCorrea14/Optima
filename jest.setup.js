 import "@testing-library/jest-dom";

const originalWarn = console.warn.bind(console);
const originalError = console.error.bind(console);

beforeAll(() => {
  console.warn = (msg, ...args) => {
    if (typeof msg === "string" && msg.includes("@material-tailwind")) return;
    originalWarn(msg, ...args);
  };
  console.error = (msg, ...args) => {
    if (typeof msg === "string" && msg.includes("not wrapped in act")) return;
    originalError(msg, ...args);
  };
});

afterAll(() => {
  console.warn = originalWarn;
  console.error = originalError;
});