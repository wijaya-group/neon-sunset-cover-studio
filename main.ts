// Neon Sunset Cover Studio — entrypoint (Node 22, standard library only).
//
// This program stages the cover-art web app for the grader. It copies the
// static app and the maker's screenshots into the output directory, then
// asks the vendored make.fun library to summarise the staged entry into
// dossier.json, which is the summary the judge reads.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it with /output as the destination instead.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-app.ts";

// The repository root is the folder this file lives in.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Where the staged entry goes: the environment's choice, or /output.
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's limits for this bounty (from the kit's gate): how much source
// text the dossier may carry (160 KiB), how many screenshots it may hold and
// how large each may be (4, at most 256 KiB), and how large app/ may grow in
// files (993), in bytes (48 MiB) and in path length (1000 bytes).
const gateCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  app_max_files: 993,
  app_max_bytes: 48 * 1024 * 1024,
  app_path_max_bytes: 1000,
};

// Copy one top-level folder of the repository into the output directory,
// creating it there first; skip it quietly when the repository has none.
function stageFolder(folderName: string): void {
  const source = join(repoRoot, folderName);
  if (!existsSync(source)) return;
  cpSync(source, join(destination, folderName), { recursive: true });
}

mkdirSync(destination, { recursive: true });
stageFolder("app");
stageFolder("screenshots");

// Build the dossier from the staged entry and write it beside the copies.
const summary = buildDossier(destination, gateCaps);
writeFileSync(join(destination, "dossier.json"), summary);
