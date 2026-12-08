// Stops with a clear message when react-gridix is not installed (the demos and the API reference both need it).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = path.join(site, "node_modules", "react-gridix", "package.json");
if (!fs.existsSync(pkg)) {
  console.error("[docs] react-gridix is not installed. Run `npm install` in this folder (it is installed from npmjs).");
  process.exit(1);
}
const v = JSON.parse(fs.readFileSync(pkg, "utf8")).version;
console.log(`[docs] using react-gridix ${v} from node_modules`);
