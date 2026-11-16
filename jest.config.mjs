import nextJest from "next/jest.js";

// next/jest configura a transformação com o compilador do Next (SWC),
// carrega o next.config e os arquivos .env e ignora node_modules e .next.
const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  // As regras de negócio em lib/domain são funções puras: não precisam de DOM.
  testEnvironment: "node",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.next/"],
};

export default createJestConfig(config);
