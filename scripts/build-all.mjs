// Runs every generator of the site, in the order they need each other.
//   1. the demos (copied from source/demo, run against the react-gridix package installed from npm)
//   2. the API reference (read from the types of the installed react-gridix package)
//   3. the pages and the search index (read from source/DOCUMENTATION.md and source/README.md)
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const steps = ["check-package.mjs", "sync-demos.mjs", "build-api.mjs", "build-content.mjs"];
for (const step of steps) {
  const r = spawnSync(process.execPath, [path.join(here, step)], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
console.log("[docs] content is ready");
