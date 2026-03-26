const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

const customJestConfig = {
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  // Fusionamos los patrones de búsqueda para encontrar TODOS los tests
  testMatch: [
    "<rootDir>/src/**/*.test.{js,jsx,ts,tsx}",
    "**/__test__/**/*.test.jsx",
    "**/__tests__/**/*.test.jsx" 
  ],
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/"],
  
  // CONFIGURACIÓN DE COBERTURA: Esto es lo que lee SonarQube
  collectCoverage: true,
  collectCoverageFrom: [
    "src/app/dashboard/tutors/**/*.{js,jsx}",
    "src/app/dashboard/projects/**/*.{js,jsx}",
    "src/app/dashboard/students/**/*.{js,jsx}", // <-- Agregamos lo de Isabella
    "src/**/CreateProjectDialog.jsx",
    "src/**/ProjectTable.jsx",
    "!src/**/*.test.{js,jsx}",
    "!src/**/styles/**",
    "!**/node_modules/**",
  ],
  coverageThreshold: {
    global: { branches: 50, functions: 60, lines: 60, statements: 60 },
  },
  coverageReporters: ["text", "lcov", "html"],
  testTimeout: 20000,
  transformIgnorePatterns: [
    "/node_modules/(?!(@material-tailwind|@heroicons)/)",
  ],
};

module.exports = createJestConfig(customJestConfig);