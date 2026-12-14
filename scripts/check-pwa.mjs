import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const required = [
  "public/sw.js",
  "public/manifest.json",
  "public/kd-icon-192.png",
  "public/kd-icon-512.png",
  "src/lib/local-db/db.ts",
  "src/lib/local-db/outbox.ts",
  "src/lib/local-db/sync-engine.ts",
  "src/lib/local-db/sync-bootstrap.ts",
  "src/features/orders/components/complete-order-button.tsx",
  "src/features/billing/components/billing-form.tsx",
  "src/features/inventory/components/inventory-adjustment-form.tsx",
];
const missing = required.filter((file) => !existsSync(resolve(root, file)));
if (missing.length) {
  console.error("PWA release check failed. Missing:");
  for (const file of missing) console.error(` - ${file}`);
  process.exit(1);
}
const sw = readFileSync(resolve(root, "public/sw.js"), "utf8");
const manifest = JSON.parse(readFileSync(resolve(root, "public/manifest.json"), "utf8"));
const checks = [
  ["service worker install handler", sw.includes('addEventListener("install"')],
  ["service worker activate handler", sw.includes('addEventListener("activate"')],
  ["offline navigation fallback", sw.includes("networkFirst")],
  ["API exclusion from cache", sw.includes("/api/")],
  ["background sync hook", sw.includes('addEventListener("sync"')],
  ["sync request bridge", sw.includes("KD_SYNC_REQUESTED")],
  ["standalone PWA", manifest.display === "standalone"],
  ["dashboard start URL", manifest.start_url === "/dashboard"],
];
const failed = checks.filter(([, ok]) => !ok);
if (failed.length) {
  console.error("PWA release check failed:");
  for (const [name] of failed) console.error(` - ${name}`);
  process.exit(1);
}
console.log("PWA release checks passed.");
