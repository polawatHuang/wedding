import { readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";

async function listJavaScriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      files.push(...await listJavaScriptFiles(`${directory}/${entry.name}`));
    } else if (entry.name.endsWith(".js")) {
      files.push(`${directory}/${entry.name}`);
    }
  }

  return files;
}

const files = await listJavaScriptFiles("src");
if (files.length === 0) {
  throw new Error("No backend JavaScript source files found");
}

for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`JavaScript syntax check failed for ${file}: ${result.stderr}`);
  }
}

console.log(`Backend JavaScript syntax boundary checked: ${files.length} source file(s)`);
