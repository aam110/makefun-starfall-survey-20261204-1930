// main.ts — the entry program for STARFALL SURVEY.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts. Node 22, standard library only, no network,
// no deletion of anything: it only creates directories, copies files
// in, and writes dossier.json. Two runs write byte-identical bytes.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const gameOut = join(outputDir, 'game');
const shotsOut = join(outputDir, 'screenshots');
mkdirSync(gameOut, { recursive: true });
mkdirSync(shotsOut, { recursive: true });

cpSync(join(repoRoot, 'game'), gameOut, { recursive: true });
cpSync(join(repoRoot, 'screenshots'), shotsOut, { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
