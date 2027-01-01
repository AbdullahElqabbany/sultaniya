// Usage: node check-language.js old.json new.json
const fs = require("node:fs");
const fields = new Set(["title", "goal", "name", "text", "who", "say", "label", "about", "out"]);

function strip(value, field) {
  if (Array.isArray(value)) return value.map(item => strip(item, field));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, strip(item, field === "labels" ? "label" : key)]));
  }
  if (typeof value === "string" && fields.has(field)) return "";
  return value;
}

function structure(file) {
  return JSON.stringify(strip(JSON.parse(fs.readFileSync(file, "utf8"))));
}

try {
  const [oldFile, newFile] = process.argv.slice(2);
  if (structure(oldFile) !== structure(newFile)) throw new Error();
  console.log("PASS: identical after stripping display text");
} catch {
  console.error("FAIL: files differ outside display text or could not be read");
  process.exitCode = 1;
}
