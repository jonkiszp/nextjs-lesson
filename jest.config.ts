import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest();

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  roots: [
    '<rootDir>/app',
    '<rootDir>/jest-test',
  ],
  // Alias "@/..." z tsconfig.json (np. import { zdjecia } from "@/lib/zdjecia")
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
};

export default createJestConfig(config);
