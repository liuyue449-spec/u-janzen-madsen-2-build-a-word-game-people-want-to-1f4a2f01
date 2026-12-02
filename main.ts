// MORPH's hand-in, written for Node 22 with the standard library only.
//
// The game itself is the plain static files under game/ — game/index.html and its ES
// modules, no library, no build step, no network request — so any static server can
// serve it to desktop Chrome. This program is the entrypoint the competition asks
// for: it copies game/ and screenshots/ from the repository into the output
// directory and writes the dossier there, using the vendored make.fun library
// (vendor/makefun-game.ts, copied unchanged from the kit's starter).
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game locally first with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The gate's caps, as the kit's RULES.txt states them: dossier text capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most 993 entries and
// 48 MiB in all, no path under game/ over 1,000 bytes.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(source, target) {
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  if (existsSync(join(repoRoot, 'screenshots'))) {
    copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
  }
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(outputDir, dossierCaps));
  return dossierPath;
}

try {
  const written = handIn();
  console.log(`dossier written to ${written}`);
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier refuses the entry: say why and fail, instead of handing in
    // a dossier the gate would reject.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
