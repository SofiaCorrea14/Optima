module.exports = {
    testEnvironment: "jsdom",
    moduleNameMapper: {
      "^@/(.*)$": "<rootDir>/src/$1",  // Para que funcionen los imports con @/
    },
    transform: {
      "^.+\\.[jt]sx?$": "babel-jest",  // Transforma archivos js/jsx/ts/tsx con Babel
    },
    moduleFileExtensions: ["js", "jsx"],
    testPathIgnorePatterns: ["/node_modules/", "/.next/"],
    setupFilesAfterEnv: ["<rootDir>/jest.setup.js"], // Archivo de setup
  };