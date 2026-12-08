// Builds the API reference from the TypeScript types of the library (the installed react-gridix package), so it is always exact.
//
// Everything the package exports becomes an entry: components (DataGrid, Checkbox ...), interfaces (each property with its
// type, whether it is optional and its comment), and type aliases. The comments written above each property in the source
// are the descriptions, including their `@example` and `@default` tags.
// Output: .generated/api.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { codeBlockHtml, createMarkdown, htmlToText } from "./lib/markdown.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, "..");
// The types of the react-gridix package installed from npm (one rolled-up file with every comment kept)
const entry = path.join(site, "node_modules", "react-gridix", "dist", "index.d.ts");
if (!fs.existsSync(entry)) throw new Error("[docs] react-gridix is not installed (node_modules/react-gridix/dist/index.d.ts is missing). Run `npm install`.");
fs.mkdirSync(path.join(site, ".generated"), { recursive: true });

// ---- the program ----
const program = ts.createProgram([entry], {
  noEmit: true,
  skipLibCheck: true,
  strict: true,
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.Preserve,
  types: [],
});
const checker = program.getTypeChecker();
const sourceFile = program.getSourceFile(entry);
const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
if (!moduleSymbol) throw new Error("[docs] could not read the exports of react-gridix");

const md = createMarkdown();
/** Names of everything exported; used to turn `{@link Name}` into a link. */
const exported = checker.getExportsOfModule(moduleSymbol);
const names = new Set(exported.map((s) => s.getName()));

/** A comment (display parts) as text: `{@link X}` becomes `X` in code marks, so it can be linked later. */
const partsToText = (parts) =>
  (parts ?? [])
    .map((p) => (p.kind === "link" || p.kind === "linkName" || p.kind === "linkText" ? p.text : p.text))
    .join("")
    .replace(/\{@link\s+([^}\s|]+)(?:[\s|]+([^}]*))?\}/g, (_, target, label) => `\`${(label || target).trim()}\``)
    .trim();

/** Markdown of a comment to HTML. */
const commentHtml = (text) => (text ? md.parseBlock(text) : "");
const oneLine = (text) => text.replace(/\s+/g, " ").trim();

/** The documentation of a symbol: its description, and the `@example`, `@default` and `@deprecated` tags. */
function docOf(symbol) {
  const description = partsToText(symbol.getDocumentationComment(checker));
  const tags = symbol.getJsDocTags(checker);
  const examples = tags.filter((t) => t.name === "example").map((t) => partsToText(t.text));
  const def = tags.find((t) => t.name === "default" || t.name === "defaultValue");
  const deprecated = tags.find((t) => t.name === "deprecated");
  return {
    description,
    html: commentHtml(description),
    // `@example` text is code: shown as a fenced block unless it is already fenced
    examples: examples.map((e) => md.parseBlock(/^```/m.test(e) ? e : "```tsx\n" + e + "\n```")),
    default: def ? partsToText(def.text) : undefined,
    deprecated: deprecated ? partsToText(deprecated.text) || "Deprecated" : undefined,
  };
}

/** The properties and methods of an interface (own members only; inherited ones are listed under `extends`). */
function membersOf(decl) {
  const out = [];
  for (const m of decl.members) {
    if (!m.name && !ts.isIndexSignatureDeclaration(m)) continue;
    let name;
    let type = "";
    if (ts.isPropertySignature(m)) {
      name = m.name.getText();
      type = m.type ? oneLine(m.type.getText()) : "any";
    } else if (ts.isMethodSignature(m)) {
      name = m.name.getText();
      const params = m.parameters.map((p) => oneLine(p.getText())).join(", ");
      type = `(${params}) => ${m.type ? oneLine(m.type.getText()) : "void"}`;
    } else if (ts.isIndexSignatureDeclaration(m)) {
      name = `[${m.parameters.map((p) => oneLine(p.getText())).join(", ")}]`;
      type = m.type ? oneLine(m.type.getText()) : "any";
    } else continue;
    const symbol = m.name ? checker.getSymbolAtLocation(m.name) : undefined;
    const doc = symbol ? docOf(symbol) : { description: "", html: "", examples: [] };
    out.push({
      name: name.replace(/^["']|["']$/g, ""),
      optional: !!m.questionToken,
      readonly: !!m.modifiers?.some((x) => x.kind === ts.SyntaxKind.ReadonlyKeyword),
      type,
      ...doc,
    });
  }
  return out;
}

/** Which group of the reference an entry belongs to. */
function groupOf(name, kind) {
  if (kind === "component") return "Components";
  if (kind === "constant") return "Constants";
  if (/Props$|Options$|Definition$|Def$/.test(name)) return "Props and options";
  if (/Event$|Events$|Params$|Context$|Request$|Result$|Model$|Change$/.test(name)) return "Events and callback arguments";
  return kind === "type" ? "Type aliases" : "Interfaces";
}

const items = [];
for (const sym of exported) {
  const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
  const decl = target.declarations?.[0];
  if (!decl) continue;
  const name = sym.getName();
  const pos = decl.getSourceFile().getLineAndCharacterOfPosition(decl.getStart());
  // The package ships type files, not sources, so there is no source location to show
  const file = "";
  const base = { name, file, line: pos.line + 1, ...docOf(target) };
  let item;
  if (ts.isInterfaceDeclaration(decl)) {
    item = {
      ...base,
      kind: "interface",
      generics: decl.typeParameters?.map((t) => oneLine(t.getText())) ?? [],
      extends: decl.heritageClauses?.flatMap((h) => h.types.map((t) => oneLine(t.getText()))) ?? [],
      members: membersOf(decl),
    };
  } else if (ts.isTypeAliasDeclaration(decl)) {
    item = {
      ...base,
      kind: "type",
      generics: decl.typeParameters?.map((t) => oneLine(t.getText())) ?? [],
      typeText: decl.type.getText().trim(),
      // an object type written inline: list its members like an interface
      members: ts.isTypeLiteralNode(decl.type) ? membersOf(decl.type) : [],
    };
  } else if (ts.isFunctionDeclaration(decl) || ts.isVariableDeclaration(decl)) {
    // Components: the first parameter is the props type
    const fn = ts.isFunctionDeclaration(decl) ? decl : undefined;
    const propsType = fn?.parameters[0]?.type ? oneLine(fn.parameters[0].type.getText()) : "";
    item = { ...base, kind: "component", generics: fn?.typeParameters?.map((t) => oneLine(t.getText())) ?? [], propsType, members: [] };
    // A constant (an array or an object such as ALL_CHART_TYPES or PALETTES) is a value, not a component
    if (!fn) {
      const init = decl.initializer;
      const isComponent = init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init) || (ts.isCallExpression(init) && /^(React\.)?(memo|forwardRef)$/.test(init.expression.getText())));
      if (!isComponent) item = { ...base, kind: "constant", generics: [], typeText: decl.type ? oneLine(decl.type.getText()) : oneLine(checker.typeToString(checker.getTypeAtLocation(decl))), members: [] };
    }
  } else if (ts.isEnumDeclaration(decl)) {
    item = { ...base, kind: "type", generics: [], typeText: decl.members.map((m) => m.name.getText()).join(" | "), members: [] };
  } else continue;
  // Type aliases and constants: show the declaration itself, highlighted
  if (item.kind === "type") item.declHtml = codeBlockHtml(`type ${name}${item.generics.length ? `<${item.generics.join(", ")}>` : ""} =${item.typeText.includes("\n") ? "\n  " : " "}${item.typeText};`, "ts");
  if (item.kind === "constant") item.declHtml = codeBlockHtml(`const ${name}: ${item.typeText};`, "ts");
  item.group = groupOf(name, item.kind);
  item.summary = htmlToText(item.html).slice(0, 200);
  items.push(item);
}

// Constants like ALL_CHART_TYPES are values, not types: keep them as small entries too
items.sort((a, b) => (a.kind === "component" ? 0 : 1) - (b.kind === "component" ? 0 : 1) || a.name.localeCompare(b.name));

const groups = ["Components", "Constants", "Props and options", "Events and callback arguments", "Interfaces", "Type aliases"].map((title) => ({
  title,
  names: items.filter((i) => i.group === title).map((i) => i.name),
}));

fs.writeFileSync(path.join(site, ".generated", "api.json"), JSON.stringify({ items, groups, names: [...names] }));
console.log(`[docs] API reference: ${items.length} entries, ${items.reduce((n, i) => n + i.members.length, 0)} members`);
