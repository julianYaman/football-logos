import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

// Use the published file layout, including any chunks shared by tsup entries.
const cwd = mkdtempSync(join(tmpdir(), "football-logos-lite-"));
try {
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true }));
  const name = execFileSync("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", cwd],
    { encoding: "utf8" }).trim();
  execFileSync("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", join(cwd, name)], { cwd });
  const check = `
    const { createResolver } = api;
    const resolver = createResolver({ countries: {} });
    if (resolver.listCountries().length) throw Error("Unexpected catalog");
  `;
  for (const [file, prelude] of [
    ["test.mjs", 'import * as api from "football-logos/lite";'],
    ["test.cjs", 'const api = require("football-logos/lite");'],
  ]) {
    writeFileSync(join(cwd, file), prelude + check);
    execFileSync(process.execPath, [file], { cwd });
  }

  for (const entry of ["football-logos", "football-logos/lite"]) {
    const { outputFiles, metafile } = await build({
      stdin: { contents: `export * from "${entry}";`, resolveDir: cwd },
      bundle: true, minify: true, format: "esm", write: false, metafile: true,
    });
    const output = outputFiles[0];
    const gzip = gzipSync(output.contents).length;
    console.log(`${entry}: ${output.contents.length} bytes, ${gzip} gzip`);
    if (entry.endsWith("/lite")) {
      assert(!Object.keys(metafile.inputs).some(path => path.includes("catalog.fallback")));
      assert(!output.text.includes("bayern-munchen"), "Bundled catalog data found");
      assert(gzip < 10_000, "Lite exceeded its 10 KB gzip budget");
    }
  }
} finally {
  rmSync(cwd, { force: true, recursive: true });
}
