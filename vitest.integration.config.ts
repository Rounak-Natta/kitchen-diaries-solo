import { defineConfig } from "vitest/config";
import path from "node:path";
import fs from "node:fs";

const rootDir = process.cwd();
const envTestPath = path.resolve(rootDir, ".env.test");

// Load .env.test when present.
// Fall back to .env so integration tests can still start
// in environments where a dedicated test env file is not present.
if (fs.existsSync(envTestPath)) {
  process.loadEnvFile(envTestPath);
} else {
  const envPath = path.resolve(rootDir, ".env");

  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["tests/integration/**/*.test.ts"],
    exclude: ["tests/integration/subscription/device-activation-api.integration.test.ts", "tests/integration/sync-push.integration.test.ts"],
    setupFiles: ["tests/integration/setup.ts"],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    isolate: true,
  },
  resolve: {
    alias: {
      "@": path.join(rootDir, "src"),
    },
  },
});
