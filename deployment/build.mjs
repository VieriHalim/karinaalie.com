// Compile the browser app in isolation. The original worker and its data stay in place.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const site = join(root, "site");
const staging = mkdtempSync(join(site, "pages-build-"));
const deployment = join(root, "deployment");
const output = join(deployment, "out");
try {
  // Leave out the worker endpoints, server bindings, local files and credentials.
  for (const source of [
    "app", "components", "hooks", "public", "vendor", "postcss.config.mjs", "tsconfig.json",
    "lib/menu-data.ts", "lib/food-photos.ts", "lib/home-copy.ts", "lib/utils.ts"
  ]) {
    cpSync(join(site, source), join(staging, source), {
      recursive: true,
      filter: path => path !== join(site, "app/api") && path !== join(site, "app/chatgpt-auth.ts")
    });
  }
  writeFileSync(join(staging, "next.config.mjs"), `
export default {
  output: "export",
  images: { unoptimized: true },
  experimental: { cpus: 2 },
  outputFileTracingRoot: new URL("../", import.meta.url).pathname
};`);
  execFileSync(process.execPath, [join(site, "node_modules/next/dist/bin/next"), "build", "--webpack"], {
    cwd: staging, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }
  });
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output, { recursive: true });
  cpSync(join(staging, "out"), output, { recursive: true });
  for (const file of ["_headers", "_redirects"]) cpSync(join(deployment, file), join(output, file));
} finally {
  rmSync(staging, { recursive: true, force: true });
}
