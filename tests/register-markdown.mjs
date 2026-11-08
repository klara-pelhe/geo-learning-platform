// Node's test workers read the same Markdown text that Turbopack imports in the app.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const nodeRequire = createRequire(resolve("package.json"));
nodeRequire.extensions[".md"] = (module, filename) => {
  module.exports = readFileSync(filename, "utf8");
};
