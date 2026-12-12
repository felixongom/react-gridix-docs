// Refreshes the texts and the demos of this site from a checkout of the react-gridix repository:
//
//   npm run pull -- ../react-gridix
//
// It copies DOCUMENTATION.md, README.md and the demo/ folder into source/. The site itself never reads the repository, so it
// can live anywhere, and the docs only change when you run this.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const from = path.resolve(process.argv[2] ?? "");
if (!process.argv[2] || !fs.existsSync(path.join(from, "DOCUMENTATION.md"))) {
  console.error("Usage: npm run pull -- <path to the react-gridix repository>\n(the folder that holds DOCUMENTATION.md, README.md and demo/)");
  process.exit(1);
}
const to = path.join(site, "source");
fs.mkdirSync(to, { recursive: true });
for (const f of ["DOCUMENTATION.md", "README.md"]) fs.copyFileSync(path.join(from, f), path.join(to, f));
// The Vue guide: the README of a vue-gridix checkout, given as the second argument (`npm run pull -- ../react-gridix ../vue-gridix`)
const vueFrom = process.argv[3] ? path.resolve(process.argv[3]) : "";
if (vueFrom && fs.existsSync(path.join(vueFrom, "README.md"))) {
  fs.copyFileSync(path.join(vueFrom, "README.md"), path.join(to, "VUE.md"));
  console.log(`[docs] source/VUE.md refreshed from ${vueFrom}`);
}
fs.rmSync(path.join(to, "demo"), { recursive: true, force: true });
fs.cpSync(path.join(from, "demo"), path.join(to, "demo"), { recursive: true });
console.log(`[docs] source/ refreshed from ${from}`);
