const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

const customJestConfig = {
  setupFilesAfterFramework: ["<rootDir>/jest.setup.js"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  testMatch: [
    "<rootDir>/src/**/*.test.{js,jsx,ts,tsx}",
  ],
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/"],
  collectCoverageFrom: [
    "src/app/dashboard/tutors/**/*.{js,jsx}",
    "src/app/dashboard/components/UploadUsersExcel.jsx",
    "src/app/dashboard/components/InputUploadFiles.jsx",
    "src/app/dashboard/projects/components/ProjectDetail/UploadDocuments.jsx",
    "!src/**/*.test.{js,jsx}",
    "!src/**/styles/**",
  ],
  coverageThreshold: {
    global: { branches: 60, functions: 70, lines: 70, statements: 70 },
  },
  coverageReporters: ["text", "lcov", "html"],
  testTimeout: 15000,
  transformIgnorePatterns: [
    "/node_modules/(?!(@material-tailwind|@heroicons)/)",
  ],
};

module.exports = createJestConfig(customJestConfig);