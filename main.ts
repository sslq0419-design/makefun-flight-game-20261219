// SKERRY POST — Storm Mail Flight: grading entry point.
//
// The playable game is the static site under game/ (one self-contained
// index.html, no libraries, no network requests). This program is the
// hand-in step the grader runs with Node 22.18+: it stages game/ and
// screenshots/ into the output folder and writes dossier.json there with
// the vendored make.fun library (vendor/makefun-game.ts, copied from the
// kit unchanged), so the judge reads exactly the files this repo ships.
//
// Local check without touching /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ENTRY = 'SKERRY POST — Storm Mail Flight';

// The scorer's caps for this bounty. text_max_bytes shapes the dossier
// bytes; the rest mirror the limits the scorer enforces (at most four
// screenshots of 256 KiB, game/ file count, total size and path length),
// so buildDossier refuses here exactly what it would refuse there.
const SCORER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** First folder that actually holds this entry's game/index.html. */
function findEntryRoot(): string {
  const besideThisFile = fileURLToPath(new URL('.', import.meta.url));
  const candidates = [besideThisFile, process.cwd(), '/bot', '/bot/repo'];
  for (const dir of candidates) {
    if (existsSync(join(dir, 'game', 'index.html'))) return dir;
  }
  return besideThisFile;
}

/** /output in the grader, MAKEFUN_OUTPUT_DIR locally, ./out as a fallback. */
function pickOutputDir(entryRoot: string): string {
  const wanted = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  try {
    mkdirSync(wanted, { recursive: true });
    return wanted;
  } catch {
    const fallback = join(entryRoot, 'out');
    mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

/** How many plain files sit under dir, for the run log. */
function countFiles(dir: string): number {
  if (!existsSync(dir)) return 0;
  let total = 0;
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (item.isDirectory()) total += countFiles(join(dir, item.name));
    else if (item.isFile()) total += 1;
  }
  return total;
}

/** Copy one staged folder across and report what landed. */
function stageFolder(entryRoot: string, outDir: string, name: string): void {
  const from = join(entryRoot, name);
  const to = join(outDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
  console.log(`staged ${name}/ (${countFiles(to)} file(s)) -> ${to}`);
}

function main(): void {
  const entryRoot = findEntryRoot();
  const outDir = pickOutputDir(entryRoot);
  console.log(`${ENTRY}: staging entry from ${entryRoot}`);

  stageFolder(entryRoot, outDir, 'game');
  stageFolder(entryRoot, outDir, 'screenshots');

  // The dossier is built from the staged copy, never from the repo tree,
  // so its bytes describe the same files the judge will open.
  try {
    const dossier = buildDossier(outDir, SCORER_CAPS);
    writeFileSync(join(outDir, 'dossier.json'), dossier);
    const bytes = Buffer.byteLength(dossier);
    console.log(`wrote dossier.json (${bytes} bytes) -> ${join(outDir, 'dossier.json')}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`${ENTRY}: dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  console.log(`${ENTRY}: hand-in complete, open game/index.html to fly.`);
}

main();
