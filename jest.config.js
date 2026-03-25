module.exports = {
  testEnvironment: "jsdom",

  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",  // ✅ correcto para Next.js
  },

  transform: {
    "^.+\\.[jt]sx?$": "babel-jest",
  },

  moduleFileExtensions: ["js", "jsx"],

  testPathIgnorePatterns: [
    "/node_modules/",
    "/.next/"
  ],

  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],

  testMatch: [
    "**/__test__/**/ProyectoValido.test.jsx",
    "**/__test__/**/ProyectoValidoConAval.test.jsx",
    "**/__test__/**/ProyectoValidoSinAval.test.jsx",
    "**/__test__/**/CamposVacios.test.jsx",
    "**/__test__/**/BackendFalla.test.jsx",
    "**/__test__/**/TodosLosProyectos.test.jsx",
    "**/__test__/**/FalloPeticion.test.jsx",
    "**/__test__/**/FiltroTodos.test.jsx",
    "**/__test__/**/FiltroCodigo.test.jsx",
    "**/__test__/**/FiltroSemestre.test.jsx",
    "**/__test__/**/FiltroTipologia.test.jsx",
    "**/__test__/**/FlujoGeneral.test.jsx",
    "**/__test__/**/FalloTest.test.jsx",
    "**/__test__/**/ActualizacionEtapa.test.jsx",
    "**/__test__/**/ActualizacionOtraEtapa.test.jsx",
    "**/__test__/**/ErrorActualizacion.test.jsx",
    "**/__test__/**/AsignacionExitosa.test.jsx",
    "**/__test__/**/AsignacionBackendFalla.test.jsx",
    "**/__test__/**/AsignacionSinUsuarios.test.jsx",
    "**/__test__/**/CreateProjectDialog.coverage.test.jsx",
  ],

  collectCoverage: true,
  collectCoverageFrom: [
    "src/**/CreateProjectDialog.jsx",
    "src/**/ProjectTable.jsx",
    "src/**/ProjectDetail.jsx",
    "src/**/AssignNewUsers.jsx",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["lcov", "text"],
};