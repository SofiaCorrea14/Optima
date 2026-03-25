import "@testing-library/jest-dom";

// Mock de animate para material-ripple-effects
if (!Element.prototype.animate) {
  Element.prototype.animate = jest.fn();
}